import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import { APP_CONFIG, QUICKBOOKS_EXEMPT_KEY, QUICKBOOKS_WALK_IN_NAME } from '@glassdesk/shared';
import type { Customer, Prisma, QuickBooksConnection, QuickBooksSync, Supplier } from '@prisma/client';
import { runAsBackground } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import {
  EXPENSE_ACCOUNTS_QUERY,
  INCOME_ACCOUNTS_QUERY,
  suggestExpenseAccount,
  suggestIncomeAccount,
  suggestTaxCode,
  TAX_CODES_QUERY,
  type QboAccount,
  type QboTaxCode,
} from './quickbooks.accounting';
import { QuickBooksApiError, QuickBooksClient } from './quickbooks.client';
import { QuickBooksQueue, type QuickBooksSyncHandler } from './quickbooks.queue';
import { QuickBooksService } from './quickbooks.service';

/** Can't go yet, but will by itself (e.g. its invoice is still on its way): try again later. */
export class QuickBooksWaitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuickBooksWaitError';
  }
}

/** Something in QuickBooks needs setting up first; retrying won't help until someone does. */
export class QuickBooksSetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuickBooksSetupError';
  }
}

interface Ref {
  value: string;
  name?: string;
}
interface QboRecord {
  Id: string;
  SyncToken: string;
}
interface QboInvoice extends QboRecord {
  TotalAmt: number;
  CustomerRef: Ref;
}
interface QboBill extends QboRecord {
  TotalAmt: number;
}
interface Outcome {
  qboId?: string;
  warning?: string | null;
  skipped?: boolean;
}
/** GlassDesk tax code (or "EXEMPT") -> QuickBooks TaxCode id. */
type TaxCodeMap = Record<string, string>;

const DUPLICATE_NAME = '6240';
const EXEMPT = QUICKBOOKS_EXEMPT_KEY;

/** QuickBooks wants dollars. Cents are integers, so this is exact to two places. */
const dollars = (cents: number) => Math.round(cents) / 100;
/** A date-only column (stored as UTC midnight) as YYYY-MM-DD. */
const day = (d: Date) => d.toISOString().slice(0, 10);
/** A moment as the business's calendar day. */
const businessDay = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: APP_CONFIG.defaultTimezone }).format(d);
/** QuickBooks names can't hold ":" (it means sub-customer) or line breaks, and have length limits. */
const qboName = (s: string, max: number) =>
  s.replace(/[:\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) || 'Unnamed';
/** Quotes a value for a QuickBooks query. */
const q = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

type InvoiceRow = Prisma.InvoiceGetPayload<{ include: { lines: true; customer: true; location: true } }>;

/** One connection and a valid token, for the length of one sync. */
class Session {
  constructor(
    private readonly client: QuickBooksClient,
    readonly conn: QuickBooksConnection,
    private readonly token: string,
  ) {}

  get realmId(): string {
    return this.conn.realmId;
  }

  async query<T>(entity: string, sql: string): Promise<T[]> {
    const res = await this.client.query<Record<string, T[] | undefined>>(this.realmId, this.token, sql);
    return res.QueryResponse[entity] ?? [];
  }

  async get<T>(entity: string, id: string): Promise<T> {
    const res = await this.client.request<Record<string, T>>(
      this.realmId,
      this.token,
      'GET',
      `${entity.toLowerCase()}/${encodeURIComponent(id)}`,
    );
    return res[entity] as T;
  }

  /** POST to /{entity}[?operation=...]; returns the record QuickBooks sends back. */
  async post<T>(entity: string, body: unknown, operation?: string): Promise<T> {
    const path = `${entity.toLowerCase()}${operation ? `?operation=${operation}` : ''}`;
    const res = await this.client.request<Record<string, T>>(this.realmId, this.token, 'POST', path, body);
    return res[entity] as T;
  }
}

/**
 * Sends invoices, payments and supplier bills to QuickBooks Online, creating the customers, vendors
 * and items they need on the way. Runs in the queue worker, as background work (see runAsBackground).
 */
@Injectable()
export class QuickBooksSyncService implements QuickBooksSyncHandler, OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly client: QuickBooksClient,
    private readonly quickbooks: QuickBooksService,
    private readonly queue: QuickBooksQueue,
  ) {}

  onModuleInit(): void {
    this.queue.handle(this);
  }

  sweep(): Promise<string[]> {
    return runAsBackground('quickbooks-sweep', async () => {
      const rows = await this.prisma.db.quickBooksSync.findMany({
        where: { status: 'PENDING' },
        orderBy: { createdAt: 'asc' },
        select: { id: true },
        take: 500,
      });
      return rows.map((r) => r.id);
    });
  }

  process(syncId: string): Promise<void> {
    return runAsBackground('quickbooks-sync', async () => {
      const db = this.prisma.db;
      const row = await db.quickBooksSync.findUnique({ where: { id: syncId } });
      if (!row || row.status === 'SENT' || row.status === 'SKIPPED') return;
      const conn = await db.quickBooksConnection.findUnique({ where: { realmId: row.realmId } });
      if (!conn) {
        await this.fail(row, 'This QuickBooks company is no longer connected.');
        return;
      }
      let outcome: Outcome;
      try {
        outcome = await this.quickbooks.withAccess(conn, (token) =>
          this.dispatch(new Session(this.client, conn, token), row),
        );
      } catch (e) {
        await this.fail(row, readable(e));
        // Validation and setup problems need a person; everything else is tried again by the queue.
        if (retryable(e)) throw e;
        return;
      }
      await db.quickBooksSync.update({
        where: { id: row.id },
        data: {
          status: outcome.skipped ? 'SKIPPED' : 'SENT',
          qboId: outcome.qboId ?? null,
          warning: outcome.warning ?? null,
          lastError: null,
          attempts: { increment: 1 },
          sentAt: new Date(),
        },
      });
    });
  }

  private async fail(row: QuickBooksSync, message: string): Promise<void> {
    await this.prisma.db.quickBooksSync.update({
      where: { id: row.id },
      data: { status: 'FAILED', lastError: message.slice(0, 1000), attempts: { increment: 1 } },
    });
  }

  private dispatch(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const key = `${row.entityType}:${row.action}`;
    switch (key) {
      case 'Invoice:send':
        return this.sendInvoice(s, row);
      case 'Invoice:void':
        return this.voidInvoice(s, row);
      case 'Payment:send':
        return this.sendPayment(s, row);
      case 'Payment:void':
        return this.voidPayment(s, row);
      case 'Bill:send':
        return this.sendBill(s, row);
      default:
        throw new QuickBooksSetupError(`Don't know how to send ${key}`);
    }
  }

  // ───────── Invoices

  private async sendInvoice(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const existing = await this.link(s, 'Invoice', row.entityId);
    if (existing) return { qboId: existing.qboId };
    const invoice = await this.prisma.db.invoice.findUnique({
      where: { id: row.entityId },
      include: { lines: { orderBy: { sortOrder: 'asc' } }, customer: true, location: true },
    });
    if (!invoice) throw new QuickBooksSetupError('The invoice no longer exists.');
    // A void row follows; there is nothing to send.
    if (invoice.status === 'VOID') return { skipped: true, warning: 'Voided before it was sent.' };

    const customerRef = await this.customer(s, invoice.customer);
    const docNumber = String(invoice.number);
    // A crash after QuickBooks saved it but before we did: take that one instead of a second copy.
    const [already] = await s.query<QboInvoice>(
      'Invoice',
      `select * from Invoice where DocNumber = ${q(docNumber)} and CustomerRef = ${q(customerRef)}`,
    );
    const saved = already ?? (await s.post<QboInvoice>('Invoice', await this.invoiceBody(s, invoice, customerRef)));
    await this.saveLink(s, 'Invoice', invoice.id, saved);
    const ours = dollars(invoice.totalCents);
    return {
      qboId: saved.Id,
      warning:
        Math.abs(saved.TotalAmt - ours) > 0.001
          ? `QuickBooks shows a total of $${saved.TotalAmt.toFixed(2)}; this invoice is $${ours.toFixed(2)}. Check the tax in QuickBooks.`
          : null,
    };
  }

  private async invoiceBody(s: Session, invoice: InvoiceRow, customerRef: string): Promise<object> {
    const taxCodes = await this.taxCodes(s, invoice.lines);
    const memo = [
      invoice.poNumber && `PO ${invoice.poNumber}`,
      invoice.vehicleDescription,
      invoice.vin && `VIN ${invoice.vin}`,
      invoice.customer.type === 'RETAIL' && (await this.walkInsGrouped()) ? invoice.billToName : null,
    ].filter(Boolean);
    const lines = [];
    for (const l of invoice.lines) {
      const qty = Number(l.quantity);
      // QuickBooks checks Amount = Qty × UnitPrice; if rounding broke that, send the line as one unit.
      const exact = Math.abs(qty * l.unitPriceCents - l.lineSubtotalCents) < 0.5;
      lines.push({
        DetailType: 'SalesItemLineDetail',
        Amount: dollars(l.lineSubtotalCents),
        Description: exact ? l.description : `${l.description} (× ${qty})`,
        SalesItemLineDetail: {
          ItemRef: { value: await this.item(s, l.code) },
          Qty: exact ? qty : 1,
          UnitPrice: exact ? dollars(l.unitPriceCents) : dollars(l.lineSubtotalCents),
          TaxCodeRef: { value: taxCodes[taxKey(l)] },
        },
      });
    }
    return {
      DocNumber: String(invoice.number),
      TxnDate: day(invoice.issueDate),
      DueDate: day(invoice.dueDate),
      CustomerRef: { value: customerRef },
      GlobalTaxCalculation: 'TaxExcluded',
      Line: lines,
      ...(memo.length ? { CustomerMemo: { value: memo.join(' · ').slice(0, 1000) } } : {}),
      PrivateNote: `From GlassDesk, invoice #${invoice.number}`,
      ...(invoice.billToEmail ? { BillEmail: { Address: invoice.billToEmail } } : {}),
      ...this.department(s, invoice.location.quickbooksLocationId),
    };
  }

  private async voidInvoice(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const link = await this.link(s, 'Invoice', row.entityId);
    if (!link) return this.notSentYet(s, row);
    const current = await s.get<QboRecord>('Invoice', link.qboId);
    const saved = await s.post<QboRecord>('Invoice', { Id: current.Id, SyncToken: current.SyncToken }, 'void');
    await this.saveLink(s, 'Invoice', row.entityId, saved);
    return { qboId: saved.Id };
  }

  // ───────── Payments

  /** Creates the payment, or updates it when it was applied to other invoices since. */
  private async sendPayment(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const payment = await this.prisma.db.payment.findUnique({
      where: { id: row.entityId },
      include: { customer: true, allocations: { include: { invoice: { select: { id: true, number: true } } } } },
    });
    if (!payment) throw new QuickBooksSetupError('The payment no longer exists.');
    if (payment.voidedAt) return { skipped: true, warning: 'Voided before it was sent.' };

    const lines = [];
    const left: number[] = [];
    for (const a of payment.allocations) {
      const link = await this.link(s, 'Invoice', a.invoice.id);
      if (!link) {
        const waiting = await this.prisma.db.quickBooksSync.findFirst({
          where: { realmId: s.realmId, entityType: 'Invoice', entityId: a.invoice.id, action: 'send', status: { in: ['PENDING', 'FAILED'] } },
        });
        if (waiting) throw new QuickBooksWaitError(`Waiting for invoice #${a.invoice.number} to reach QuickBooks.`);
        left.push(a.invoice.number);
        continue;
      }
      lines.push({ Amount: dollars(a.amountCents), LinkedTxn: [{ TxnId: link.qboId, TxnType: 'Invoice' }] });
    }
    const body = {
      CustomerRef: { value: await this.customer(s, payment.customer) },
      TotalAmt: dollars(payment.amountCents),
      TxnDate: businessDay(payment.receivedAt),
      ...(payment.reference ? { PaymentRefNum: payment.reference.slice(0, 21) } : {}),
      PrivateNote: [`From GlassDesk: ${payment.method.replace('_', ' ').toLowerCase()}`, payment.notes]
        .filter(Boolean)
        .join(' · ')
        .slice(0, 4000),
      Line: lines,
    };
    const link = await this.link(s, 'Payment', payment.id);
    let saved: QboRecord;
    if (link) {
      const current = await s.get<QboRecord>('Payment', link.qboId);
      saved = await s.post<QboRecord>('Payment', { ...body, Id: current.Id, SyncToken: current.SyncToken });
    } else {
      saved = await s.post<QboRecord>('Payment', body);
    }
    await this.saveLink(s, 'Payment', payment.id, saved);
    return {
      qboId: saved.Id,
      warning: left.length
        ? `Invoice ${left.map((n) => `#${n}`).join(', ')} ${left.length === 1 ? 'is' : 'are'} not in QuickBooks, so that part is left as a credit there.`
        : null,
    };
  }

  private async voidPayment(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const link = await this.link(s, 'Payment', row.entityId);
    if (!link) return this.notSentYet(s, row);
    const current = await s.get<QboRecord>('Payment', link.qboId);
    // QuickBooks voids a payment with a sparse update, not operation=void.
    const saved = await s.post<QboRecord>(
      'Payment',
      { Id: current.Id, SyncToken: current.SyncToken, sparse: true },
      'update&include=void',
    );
    await this.saveLink(s, 'Payment', row.entityId, saved);
    return { qboId: saved.Id };
  }

  /** A void whose send hasn't gone yet: the send will see the void and skip, so wait for it. */
  private async notSentYet(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const send = await this.prisma.db.quickBooksSync.findFirst({
      where: { realmId: s.realmId, entityType: row.entityType, entityId: row.entityId, action: 'send' },
      orderBy: { createdAt: 'desc' },
    });
    if (send && (send.status === 'PENDING' || send.status === 'FAILED')) {
      throw new QuickBooksWaitError('Waiting for it to be sent first.');
    }
    return { skipped: true, warning: 'It was never in QuickBooks, so there is nothing to void.' };
  }

  // ───────── Customers, items, tax codes, locations

  // ───────── Supplier bills

  /**
   * One delivery received on a purchase order becomes one bill from that supplier, at the order's
   * costs plus the shop's GST. The row's entityId is the delivery's first stock movement; the
   * delivery is every movement of that order received at the same moment.
   */
  private async sendBill(s: Session, row: QuickBooksSync): Promise<Outcome> {
    const existing = await this.link(s, 'Bill', row.entityId);
    if (existing) return { qboId: existing.qboId };
    const db = this.prisma.db;
    const first = await db.stockMovement.findUnique({
      where: { id: row.entityId },
      select: { createdAt: true, note: true, orderLine: { select: { orderId: true } } },
    });
    if (!first?.orderLine) throw new QuickBooksSetupError('The delivery no longer exists.');
    const orderId = first.orderLine.orderId;
    const [order, delivery, earlier] = await Promise.all([
      db.purchaseOrder.findUnique({
        where: { id: orderId },
        include: { supplier: true, location: { include: { defaultTaxRate: true } } },
      }),
      db.stockMovement.findMany({
        where: { createdAt: first.createdAt, orderLine: { orderId } },
        include: { item: true, orderLine: true },
        orderBy: { orderLine: { sortOrder: 'asc' } },
      }),
      db.stockMovement.findMany({
        where: { createdAt: { lt: first.createdAt }, orderLine: { orderId } },
        distinct: ['createdAt'],
        select: { createdAt: true },
      }),
    ]);
    if (!order) throw new QuickBooksSetupError('The purchase order no longer exists.');

    const vendorRef = await this.vendor(s, order.supplier);
    // "PO12-2": the second delivery on order #12. The office can put the supplier's invoice number there instead.
    const docNumber = `PO${order.number}-${earlier.length + 1}`;
    const [already] = await s.query<QboBill>(
      'Bill',
      `select * from Bill where DocNumber = ${q(docNumber)} and VendorRef = ${q(vendorRef)}`,
    );
    const rate = order.location.defaultTaxRate;
    const tax = { taxable: true, taxRateBps: rate.isActive ? rate.rateBps : 0, taxCode: rate.code };
    let saved = already;
    if (!saved) {
      const taxCode = (await this.taxCodes(s, [tax]))[taxKey(tax)];
      const account = await this.expenseAccount(s);
      saved = await s.post<QboBill>('Bill', {
        DocNumber: docNumber,
        TxnDate: businessDay(first.createdAt),
        VendorRef: { value: vendorRef },
        GlobalTaxCalculation: 'TaxExcluded',
        Line: delivery.map((m) => {
          const theirs = m.orderLine?.supplierCode ? ` (their no. ${m.orderLine.supplierCode})` : '';
          return {
            DetailType: 'AccountBasedExpenseLineDetail',
            Amount: dollars(m.valueCents),
            Description: `${m.item.code} ${m.item.name} × ${Number(m.quantity)}${theirs}`.slice(0, 4000),
            AccountBasedExpenseLineDetail: { AccountRef: { value: account }, TaxCodeRef: { value: taxCode } },
          };
        }),
        PrivateNote: [
          `From GlassDesk, purchase order #${order.number}`,
          order.supplierReference && `their order ${order.supplierReference}`,
          first.note,
        ]
          .filter(Boolean)
          .join(' · ')
          .slice(0, 4000),
        ...this.department(s, order.location.quickbooksLocationId),
      });
    }
    await this.saveLink(s, 'Bill', row.entityId, saved);
    const ours = delivery.reduce((sum, m) => sum + m.valueCents + Math.round((m.valueCents * tax.taxRateBps) / 10_000), 0);
    return {
      qboId: saved.Id,
      warning:
        Math.abs(saved.TotalAmt - dollars(ours)) > 0.001
          ? `QuickBooks shows a total of $${saved.TotalAmt.toFixed(2)}; this delivery is $${dollars(ours).toFixed(2)} with GST. Check the bill in QuickBooks.`
          : null,
    };
  }

  /** The supplier as a QuickBooks vendor, linked or created once. */
  private vendor(s: Session, supplier: Supplier): Promise<string> {
    return this.ensure(s, 'Supplier', supplier.id, 'Vendor', qboName(supplier.name, 100), (name) => ({
      DisplayName: name,
      CompanyName: supplier.name.slice(0, 100),
      ...(supplier.email ? { PrimaryEmailAddr: { Address: supplier.email } } : {}),
      ...(supplier.phone ? { PrimaryPhone: { FreeFormNumber: supplier.phone.slice(0, 30) } } : {}),
      ...(supplier.accountNumber ? { AcctNum: supplier.accountNumber.slice(0, 100) } : {}),
    }));
  }

  private async walkInsGrouped(): Promise<boolean> {
    const settings = await this.prisma.db.businessSettings.findUnique({ where: { id: 1 } });
    return settings?.quickbooksWalkIns === 'GROUPED';
  }

  /** The QuickBooks customer id for a GlassDesk customer, creating it the first time. */
  private async customer(s: Session, c: Customer): Promise<string> {
    if (c.type === 'RETAIL' && (await this.walkInsGrouped())) {
      return this.ensure(s, 'WalkIns', 'all', 'Customer', QUICKBOOKS_WALK_IN_NAME, (name) => ({ DisplayName: name }));
    }
    const name = qboName(c.displayName, 100);
    return this.ensure(s, 'Customer', c.id, 'Customer', name, (displayName) => ({
      DisplayName: displayName,
      ...(c.companyName ? { CompanyName: qboName(c.companyName, 100) } : {}),
      ...(c.firstName ? { GivenName: c.firstName.slice(0, 100) } : {}),
      ...(c.lastName ? { FamilyName: c.lastName.slice(0, 100) } : {}),
      ...(c.email ? { PrimaryEmailAddr: { Address: c.email } } : {}),
      ...(c.phone ? { PrimaryPhone: { FreeFormNumber: c.phone } } : {}),
      ...(c.addressLine1
        ? {
            BillAddr: {
              Line1: c.addressLine1,
              ...(c.addressLine2 ? { Line2: c.addressLine2 } : {}),
              ...(c.city ? { City: c.city } : {}),
              ...(c.province ? { CountrySubDivisionCode: c.province } : {}),
              ...(c.postalCode ? { PostalCode: c.postalCode } : {}),
              Country: 'CA',
            },
          }
        : {}),
    }));
  }

  /** The QuickBooks item for an invoice line: its price list item, or "Other sales" for free-text lines. */
  private async item(s: Session, code: string | null): Promise<string> {
    const catalog = code ? await this.prisma.db.catalogItem.findUnique({ where: { code } }) : null;
    const income = await this.incomeAccount(s);
    if (!catalog) {
      return this.ensure(s, 'GenericItem', 'other', 'Item', 'Other sales', (name) => ({
        Name: name,
        Type: 'Service',
        IncomeAccountRef: { value: income },
      }));
    }
    return this.ensure(s, 'CatalogItem', catalog.id, 'Item', qboName(catalog.name, 100), (name) => ({
      Name: name,
      Sku: catalog.code.slice(0, 100),
      ...(catalog.description ? { Description: catalog.description.slice(0, 4000) } : {}),
      // Stock is counted here, not in QuickBooks: parts go over as non-inventory items.
      Type: catalog.kind === 'SERVICE' ? 'Service' : 'NonInventory',
      UnitPrice: dollars(catalog.defaultPriceCents),
      IncomeAccountRef: { value: income },
    }));
  }

  /**
   * Finds the linked QuickBooks record, or creates it. If the name is taken by a record of the
   * same kind (it was set up in QuickBooks before), that one is linked instead of making a copy.
   */
  private async ensure(
    s: Session,
    linkType: string,
    linkId: string,
    entity: 'Customer' | 'Item' | 'Vendor',
    name: string,
    body: (name: string) => object,
  ): Promise<string> {
    const link = await this.link(s, linkType, linkId);
    if (link) return link.qboId;
    const nameField = entity === 'Item' ? 'Name' : 'DisplayName';
    let saved: QboRecord;
    try {
      saved = await s.post<QboRecord>(entity, body(name));
    } catch (e) {
      if (!(e instanceof QuickBooksApiError && e.code === DUPLICATE_NAME)) throw e;
      const [same] = await s.query<QboRecord>(entity, `select * from ${entity} where ${nameField} = ${q(name)}`);
      // Taken by another kind of record (a supplier, say): keep both apart with a suffix.
      saved = same ?? (await s.post<QboRecord>(entity, body(`${name.slice(0, 90)} (${linkId.slice(0, 6)})`)));
    }
    await this.saveLink(s, linkType, linkId, saved);
    return saved.Id;
  }

  /**
   * The income account new items use: the owner's choice (Settings → QuickBooks), or a sales
   * account picked automatically once and kept on the connection.
   */
  private async incomeAccount(s: Session): Promise<string> {
    if (s.conn.incomeAccountId) return s.conn.incomeAccountId;
    const pick = suggestIncomeAccount(await s.query<QboAccount>('Account', INCOME_ACCOUNTS_QUERY));
    if (!pick) throw new QuickBooksSetupError('QuickBooks has no income account to record sales in.');
    await this.prisma.db.quickBooksConnection.update({ where: { id: s.conn.id }, data: { incomeAccountId: pick.Id } });
    s.conn.incomeAccountId = pick.Id;
    return pick.Id;
  }

  /** The account supplier bills are recorded in: the owner's choice, or cost of goods sold picked once. */
  private async expenseAccount(s: Session): Promise<string> {
    if (s.conn.expenseAccountId) return s.conn.expenseAccountId;
    const pick = suggestExpenseAccount(await s.query<QboAccount>('Account', EXPENSE_ACCOUNTS_QUERY));
    if (!pick) {
      throw new QuickBooksSetupError(
        'QuickBooks has no cost of goods sold or expense account for supplier bills. Choose one in Settings → QuickBooks, then retry.',
      );
    }
    await this.prisma.db.quickBooksConnection.update({ where: { id: s.conn.id }, data: { expenseAccountId: pick.Id } });
    s.conn.expenseAccountId = pick.Id;
    return pick.Id;
  }

  /**
   * QuickBooks tax codes for these lines: the owner's choice, or matched by name ("GST", "Exempt")
   * and kept on the connection.
   */
  private async taxCodes(s: Session, lines: TaxedLine[]): Promise<TaxCodeMap> {
    const map: TaxCodeMap = { ...((s.conn.taxCodeMap as TaxCodeMap | null) ?? {}) };
    const missing = [...new Set(lines.map(taxKey))].filter((k) => !map[k]);
    if (!missing.length) return map;
    const codes = await s.query<QboTaxCode>('TaxCode', TAX_CODES_QUERY);
    for (const key of missing) {
      const found = suggestTaxCode(codes, key);
      if (!found) {
        throw new QuickBooksSetupError(
          key === EXEMPT
            ? 'QuickBooks has no "Exempt" or "Zero-rated" tax code for lines without tax. Choose one in Settings → QuickBooks, then retry.'
            : `QuickBooks has no tax code named "${key}". Choose one in Settings → QuickBooks, then retry.`,
        );
      }
      map[key] = found.Id;
    }
    await this.prisma.db.quickBooksConnection.update({ where: { id: s.conn.id }, data: { taxCodeMap: map } });
    s.conn.taxCodeMap = map;
    return map;
  }

  /** Tags the record with the shop's QuickBooks Location (one company for all shops only). */
  private department(s: Session, quickbooksLocationId: string | null): object {
    return s.conn.locationId === null && quickbooksLocationId ? { DepartmentRef: { value: quickbooksLocationId } } : {};
  }

  private link(s: Session, entityType: string, entityId: string) {
    return this.prisma.db.quickBooksLink.findUnique({
      where: { realmId_entityType_entityId: { realmId: s.realmId, entityType, entityId } },
    });
  }

  private async saveLink(s: Session, entityType: string, entityId: string, saved: QboRecord): Promise<void> {
    await this.prisma.db.quickBooksLink.upsert({
      where: { realmId_entityType_entityId: { realmId: s.realmId, entityType, entityId } },
      create: { realmId: s.realmId, entityType, entityId, qboId: saved.Id, syncToken: saved.SyncToken },
      update: { qboId: saved.Id, syncToken: saved.SyncToken },
    });
  }
}

interface TaxedLine {
  taxable: boolean;
  taxRateBps: number;
  taxCode: string | null;
}

function taxKey(line: TaxedLine): string {
  return line.taxable && line.taxRateBps > 0 && line.taxCode ? line.taxCode : EXEMPT;
}

function retryable(e: unknown): boolean {
  if (e instanceof QuickBooksWaitError) return true;
  if (e instanceof QuickBooksSetupError || e instanceof ConflictException) return false;
  if (e instanceof QuickBooksApiError) return e.status === 429 || e.status >= 500;
  return true; // network trouble and the like
}

function readable(e: unknown): string {
  if (e instanceof ConflictException) return 'QuickBooks needs to be connected again (Settings → QuickBooks).';
  if (e instanceof Error) return e.message;
  return 'Something went wrong sending this to QuickBooks.';
}
