import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  agingBucket,
  APP_CONFIG,
  PAYMENT_METHOD_LABELS,
  STATEMENT_AGING_BUCKETS,
  type StatementActivityDto,
  type StatementAgingBucket,
  type StatementDto,
  type StatementOpenInvoiceDto,
  type StatementQuery,
  type StatementRunDto,
} from '@glassdesk/shared';
import { requireAuth } from '../context/request-context';
import { localDate } from '../invoices/invoices.service';
import { PrismaService } from '../prisma/prisma.service';

const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;

function lastDayOfMonth(month: string): string {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return isoDate(new Date(Date.UTC(y, m, 0)));
}

function addressLines(a: { addressLine1: string | null; addressLine2: string | null; city: string | null; province: string | null; postalCode: string | null }): string[] {
  const cityLine = [a.city, a.province].filter(Boolean).join(', ') + (a.postalCode ? `  ${a.postalCode}` : '');
  return [a.addressLine1, a.addressLine2, cityLine.trim()].filter((l): l is string => !!l);
}

/** The statement month (this month unless asked), its first and last day, and the day balances are taken. */
function period(tz: string, q: StatementQuery) {
  const today = localDate(tz);
  const month = q.month ?? today.slice(0, 7);
  if (month > today.slice(0, 7)) throw new BadRequestException('Choose this month or an earlier one');
  const periodStart = `${month}-01`;
  const periodEnd = lastDayOfMonth(month);
  return { month, periodStart, periodEnd, statementDate: periodEnd < today ? periodEnd : today };
}

/** Money in: a payment, or the part of one taken at a location the viewer cannot see. */
interface Credit {
  id: string;
  date: string;
  amountCents: number;
  description: string;
  /** Invoice id → cents of this credit applied to it. */
  applied: Map<string, number>;
}

/**
 * A customer's statement for one month, built on demand from invoices, payments and
 * allocations (no table). It covers the locations the viewer can see.
 *
 * Void invoices and void payments are left out completely: a void means it never counted.
 * A payment counts on the day it was received, including any credit from it applied later,
 * so the closing balance always equals the unpaid invoices minus unapplied credit.
 */
@Injectable()
export class StatementsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Statements for every business account owing money or in credit at the end of the month
   * (or today, for this month), so the office can print them all at once.
   */
  async forMonth(q: StatementQuery): Promise<StatementRunDto> {
    const settings = await this.prisma.db.businessSettings.findUnique({ where: { id: 1 } });
    const { month, statementDate } = period(settings?.timezone ?? APP_CONFIG.defaultTimezone, q);
    // Business accounts with any invoice or payment. Some may only have them at a location the
    // viewer can't see; their statement comes out at zero and is dropped below.
    const accounts = await this.prisma.db.customer.findMany({
      where: { type: 'BUSINESS', deletedAt: null, OR: [{ invoices: { some: { status: { not: 'VOID' } } } }, { payments: { some: { voidedAt: null } } }] },
      select: { id: true },
      orderBy: { displayName: 'asc' },
    });
    const statements: StatementDto[] = [];
    // A few at a time: each statement runs several queries.
    for (let i = 0; i < accounts.length; i += 4) {
      const batch = await Promise.all(accounts.slice(i, i + 4).map((a) => this.forCustomer(a.id, { month })));
      statements.push(...batch.filter((s) => s.closingBalanceCents !== 0));
    }
    return { month, statementDate, statements };
  }

  async forCustomer(customerId: string, q: StatementQuery): Promise<StatementDto> {
    const auth = requireAuth();
    const db = this.prisma.db;
    const [customer, settings] = await Promise.all([
      db.customer.findFirst({ where: { id: customerId, deletedAt: null } }),
      db.businessSettings.findUnique({ where: { id: 1 } }),
    ]);
    if (!customer) throw new NotFoundException('Customer not found');
    const tz = settings?.timezone ?? APP_CONFIG.defaultTimezone;
    const { month, periodStart, periodEnd, statementDate } = period(tz, q);

    const [invoices, payments, locations] = await Promise.all([
      db.invoice.findMany({
        where: { customerId, status: { not: 'VOID' } },
        select: { id: true, number: true, poNumber: true, issueDate: true, dueDate: true, totalCents: true, location: { select: { code: true } } },
        orderBy: [{ issueDate: 'asc' }, { number: 'asc' }],
      }),
      db.payment.findMany({
        where: { customerId, voidedAt: null },
        select: { id: true, method: true, reference: true, amountCents: true, receivedAt: true },
        orderBy: { receivedAt: 'asc' },
      }),
      auth.activeLocationId
        ? db.location.findMany({ where: { id: auth.activeLocationId }, select: { code: true, name: true } })
        : db.location.findMany({ where: { deletedAt: null }, select: { code: true, name: true }, orderBy: { name: 'asc' } }),
    ]);

    // Why prisma.system: a payment and the invoices it pays can be at different locations
    // (only the owner can do that). To count each visible payment and invoice correctly we
    // need all of their allocations, including the hidden side. Only ids already returned by
    // the scoped queries above are looked up, and nothing hidden is shown: hidden invoices
    // and payments only reduce amounts, never appear by number.
    const invoiceIds = new Set(invoices.map((i) => i.id));
    const paymentIds = new Set(payments.map((p) => p.id));
    const allocations = invoiceIds.size + paymentIds.size
      ? await this.prisma.system.paymentAllocation.findMany({
          where: { OR: [{ invoiceId: { in: [...invoiceIds] } }, { paymentId: { in: [...paymentIds] } }], payment: { voidedAt: null } },
          select: { invoiceId: true, paymentId: true, amountCents: true, payment: { select: { receivedAt: true } } },
        })
      : [];

    const credits = new Map<string, Credit>();
    for (const p of payments) {
      const ref = p.reference ? ` ${p.reference}` : '';
      credits.set(p.id, {
        id: p.id,
        date: localDate(tz, p.receivedAt),
        amountCents: p.amountCents,
        description: `Payment, ${PAYMENT_METHOD_LABELS[p.method].toLowerCase()}${ref}`,
        applied: new Map(),
      });
    }
    for (const a of allocations) {
      const own = credits.get(a.paymentId);
      if (own) {
        // Part of a visible payment that paid an invoice the viewer cannot see: not money for this statement.
        if (!invoiceIds.has(a.invoiceId)) own.amountCents -= a.amountCents;
        else own.applied.set(a.invoiceId, (own.applied.get(a.invoiceId) ?? 0) + a.amountCents);
        continue;
      }
      // A payment taken at another location paid one of these invoices.
      const key = `other:${a.paymentId}`;
      const other = credits.get(key) ?? {
        id: a.paymentId,
        date: localDate(tz, a.payment.receivedAt),
        amountCents: 0,
        description: 'Payment received at another location',
        applied: new Map<string, number>(),
      };
      other.amountCents += a.amountCents;
      other.applied.set(a.invoiceId, (other.applied.get(a.invoiceId) ?? 0) + a.amountCents);
      credits.set(key, other);
    }
    const creditList = [...credits.values()].filter((c) => c.amountCents > 0);

    // Opening balance, then the month's activity with a running balance.
    const invoiceDate = (i: (typeof invoices)[number]) => isoDate(i.issueDate);
    let opening = 0;
    for (const i of invoices) if (invoiceDate(i) < periodStart) opening += i.totalCents;
    for (const c of creditList) if (c.date < periodStart) opening -= c.amountCents;

    const inPeriod = (d: string) => d >= periodStart && d <= statementDate;
    const lines: Omit<StatementActivityDto, 'balanceCents'>[] = [
      ...invoices.filter((i) => inPeriod(invoiceDate(i))).map((i) => ({
        date: invoiceDate(i),
        kind: 'INVOICE' as const,
        id: i.id,
        description: `Invoice #${i.number}${i.poNumber ? ` · PO ${i.poNumber}` : ''}`,
        chargeCents: i.totalCents,
        creditCents: 0,
      })),
      ...creditList.filter((c) => inPeriod(c.date)).map((c) => ({
        date: c.date,
        kind: 'PAYMENT' as const,
        id: c.id,
        description: c.description,
        chargeCents: 0,
        creditCents: c.amountCents,
      })),
    ];
    // Same day: invoices before payments, so the running balance reads naturally.
    lines.sort((a, b) => a.date.localeCompare(b.date) || (a.kind === b.kind ? 0 : a.kind === 'INVOICE' ? -1 : 1));
    let running = opening;
    const activity = lines.map((l) => {
      running += l.chargeCents - l.creditCents;
      return { ...l, balanceCents: running };
    });
    const chargesCents = activity.reduce((s, l) => s + l.chargeCents, 0);
    const creditsCents = activity.reduce((s, l) => s + l.creditCents, 0);

    // What was owing on the statement date, invoice by invoice.
    const countedCredits = creditList.filter((c) => c.date <= statementDate);
    const paidBy = new Map<string, number>();
    for (const c of countedCredits) for (const [inv, cents] of c.applied) paidBy.set(inv, (paidBy.get(inv) ?? 0) + cents);
    const aging = Object.fromEntries(STATEMENT_AGING_BUCKETS.map((b) => [b, 0])) as Record<StatementAgingBucket, number>;
    const openInvoices: StatementOpenInvoiceDto[] = [];
    const issuedIds = new Set<string>();
    for (const i of invoices) {
      if (invoiceDate(i) > statementDate) continue;
      issuedIds.add(i.id);
      const balanceCents = i.totalCents - (paidBy.get(i.id) ?? 0);
      if (balanceCents <= 0) continue;
      const daysOverdue = Math.max(0, dayNumber(statementDate) - dayNumber(isoDate(i.dueDate)));
      const bucket = agingBucket(daysOverdue);
      aging[bucket] += balanceCents;
      openInvoices.push({
        id: i.id,
        number: i.number,
        locationCode: i.location.code,
        poNumber: i.poNumber,
        issueDate: invoiceDate(i),
        dueDate: isoDate(i.dueDate),
        totalCents: i.totalCents,
        balanceCents,
        daysOverdue,
        bucket,
      });
    }
    // Credit not yet used on an invoice that existed on the statement date.
    let unappliedCreditCents = 0;
    for (const c of countedCredits) {
      let used = 0;
      for (const [inv, cents] of c.applied) if (issuedIds.has(inv)) used += cents;
      unappliedCreditCents += c.amountCents - used;
    }

    return {
      customer: {
        id: customer.id,
        name: customer.displayName,
        addressLines: addressLines(customer),
        email: customer.email,
        paymentTermsDays: customer.paymentTermsDays,
        gstNumber: customer.gstNumber,
      },
      issuer: {
        businessName: settings?.displayName ?? APP_CONFIG.clientBrand.name,
        addressLines: settings ? addressLines(settings) : [],
        phone: settings?.phone ?? null,
        email: settings?.email ?? null,
        gstNumber: settings?.gstNumber ?? null,
      },
      locations,
      month,
      periodStart,
      periodEnd,
      statementDate,
      openingBalanceCents: opening,
      chargesCents,
      creditsCents,
      closingBalanceCents: opening + chargesCents - creditsCents,
      activity,
      openInvoices,
      aging,
      unappliedCreditCents,
    };
  }
}
