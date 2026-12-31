import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  APP_CONFIG,
  PAYMENT_PAGE_SIZE,
  invoiceStatusFor,
  type Paginated,
  type PaymentApplyInput,
  type PaymentCreateInput,
  type PaymentDto,
  type PaymentListQuery,
  type PaymentVoidInput,
} from '@glassdesk/shared';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { lockRows } from '../prisma/row-lock';
import type { Tx } from '../prisma/types';
import { QuickBooksOutbox } from '../quickbooks/quickbooks.queue';

const include = {
  location: { select: { code: true } },
  customer: { select: { displayName: true } },
  allocations: { include: { invoice: { select: { number: true } } }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.PaymentInclude;
type Row = Prisma.PaymentGetPayload<{ include: typeof include }>;

/** Newest first. The id breaks ties so paging by position never skips or repeats a payment. */
const LIST_ORDER = [{ receivedAt: 'desc' }, { createdAt: 'desc' }, { id: 'asc' }] satisfies Prisma.PaymentOrderByWithRelationInput[];
/** How many payments `withCredit` reads at a time while looking for ones with credit. */
const CREDIT_SCAN_BATCH = 200;

type Allocation = { invoiceId: string; amountCents: number };

const money = (c: number) => `$${(c / 100).toFixed(2)}`;

/**
 * Payments, and how they are applied to invoices. An invoice's paid amount and status, and
 * its job's PAID status, change in the same transaction as the payment.
 * Location filtering comes from the scoped client (`prisma.db`).
 */
@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly quickbooks: QuickBooksOutbox,
  ) {}

  /** Queues the payment for QuickBooks (again, after it is applied to more invoices, or voided). */
  private async toQuickBooks(tx: Tx, paymentId: string, action: 'send' | 'void'): Promise<void> {
    const p = await tx.payment.findFirstOrThrow({ where: { id: paymentId }, include: { customer: { select: { displayName: true } } } });
    await this.quickbooks.record(tx, {
      entityType: 'Payment',
      entityId: p.id,
      action,
      locationId: p.locationId,
      label: `${action === 'void' ? 'Void payment' : 'Payment'} ${money(p.amountCents)} · ${p.customer.displayName}`,
      day: new Intl.DateTimeFormat('en-CA', { timeZone: APP_CONFIG.defaultTimezone }).format(p.receivedAt),
    });
  }

  /**
   * Every allocation of these payments, including ones on invoices at locations this user
   * cannot see. `prisma.system` on purpose: the scoped client hides those rows, which would make
   * a payment look like unused credit (and let it be applied twice) or be only partly voided.
   * Only payments the caller already read through the scoped client are passed in.
   */
  private async allAllocations(paymentIds: string[]) {
    if (!paymentIds.length) return [];
    return this.prisma.system.paymentAllocation.findMany({
      where: { paymentId: { in: paymentIds } },
      select: { paymentId: true, invoiceId: true, amountCents: true },
    });
  }

  async list(q: PaymentListQuery): Promise<Paginated<PaymentDto>> {
    if (q.withCredit) return this.listWithCredit(q);
    const rows = await this.prisma.db.payment.findMany({
      where: q.customerId ? { customerId: q.customerId } : {},
      include,
      orderBy: LIST_ORDER,
      skip: q.cursor,
      take: PAYMENT_PAGE_SIZE + 1,
    });
    const items = await this.toDtos(rows.slice(0, PAYMENT_PAGE_SIZE));
    return { items, nextCursor: rows.length > PAYMENT_PAGE_SIZE ? String(q.cursor + PAYMENT_PAGE_SIZE) : null };
  }

  /**
   * Payments with money not yet applied. Credit depends on allocations, which the database can't
   * compare with the amount in a filter, so this reads the payments in batches and pages over the
   * ones with credit: every page is full until the last. The cursor is the position, among the
   * customer's unvoided payments, to carry on reading from.
   */
  private async listWithCredit(q: PaymentListQuery): Promise<Paginated<PaymentDto>> {
    const where = { ...(q.customerId ? { customerId: q.customerId } : {}), voidedAt: null };
    const found: string[] = [];
    let offset = q.cursor;
    let next: number | null = null;
    for (;;) {
      const batch = await this.prisma.db.payment.findMany({
        where,
        orderBy: LIST_ORDER,
        skip: offset,
        take: CREDIT_SCAN_BATCH,
        select: { id: true, amountCents: true },
      });
      const allocations = await this.allAllocations(batch.map((p) => p.id));
      for (const [i, p] of batch.entries()) {
        const applied = allocations.filter((a) => a.paymentId === p.id).reduce((s, a) => s + a.amountCents, 0);
        if (p.amountCents - applied <= 0) continue;
        if (found.length === PAYMENT_PAGE_SIZE) {
          next = offset + i;
          break;
        }
        found.push(p.id);
      }
      if (next !== null || batch.length < CREDIT_SCAN_BATCH) break;
      offset += CREDIT_SCAN_BATCH;
    }
    const rows = found.length ? await this.prisma.db.payment.findMany({ where: { id: { in: found } }, include, orderBy: LIST_ORDER }) : [];
    return { items: await this.toDtos(rows), nextCursor: next === null ? null : String(next) };
  }

  async get(id: string): Promise<PaymentDto> {
    const row = await this.prisma.db.payment.findFirst({ where: { id }, include });
    if (!row) throw new NotFoundException('Payment not found');
    return (await this.toDtos([row]))[0]!;
  }

  async create(input: PaymentCreateInput): Promise<PaymentDto> {
    const auth = requireAuth();
    const locationId = input.locationId ?? auth.activeLocationId;
    if (!locationId) throw new BadRequestException('Choose the location where the payment was received');
    const by = auth.actingUserId ?? auth.userId;
    const id = await this.prisma.db.$transaction(async (tx) => {
      const customer = await tx.customer.findFirst({ where: { id: input.customerId, deletedAt: null }, select: { id: true } });
      if (!customer) throw new NotFoundException('Customer not found');
      const payment = await tx.payment.create({
        data: {
          locationId,
          customerId: input.customerId,
          method: input.method,
          amountCents: input.amountCents,
          receivedAt: input.receivedAt ? new Date(input.receivedAt) : new Date(),
          reference: input.reference ?? null,
          notes: input.notes ?? null,
          recordedById: by,
        },
      });
      await this.audit.record(tx, { entityType: 'Payment', entityId: payment.id, action: 'create', after: { ...payment, allocations: input.allocations }, locationId });
      await this.allocate(tx, payment, input.allocations, by);
      await this.toQuickBooks(tx, payment.id, 'send');
      return payment.id;
    });
    return this.get(id);
  }

  /** Use the payment's unapplied credit on more invoices. */
  async apply(id: string, input: PaymentApplyInput): Promise<PaymentDto> {
    const by = requireAuth().actingUserId ?? requireAuth().userId;
    await this.prisma.db.$transaction(async (tx) => {
      const found = await tx.payment.findFirst({ where: { id }, select: { id: true } });
      if (!found) throw new NotFoundException('Payment not found');
      await lockRows(tx, 'payments', [id]);
      const payment = await tx.payment.findFirstOrThrow({ where: { id } });
      if (payment.voidedAt) throw new ConflictException('This payment is void');
      const left = payment.amountCents - (await this.allAllocations([id])).reduce((s, a) => s + a.amountCents, 0);
      const wanted = input.allocations.reduce((s, a) => s + a.amountCents, 0);
      if (wanted > left) throw new BadRequestException(`Only ${money(left)} of this payment is left to apply`);
      await this.allocate(tx, payment, input.allocations, by);
      await this.toQuickBooks(tx, id, 'send');
    });
    return this.get(id);
  }

  /** Void a payment: every invoice it paid owes that money again. */
  async void(id: string, input: PaymentVoidInput): Promise<PaymentDto> {
    const auth = requireAuth();
    const by = auth.actingUserId ?? auth.userId;
    await this.prisma.db.$transaction(async (tx) => {
      const found = await tx.payment.findFirst({ where: { id }, select: { id: true } });
      if (!found) throw new NotFoundException('Payment not found');
      // Lock the payment first, so no credit can be applied while its invoices are read.
      await lockRows(tx, 'payments', [id]);
      // Voiding changes every invoice it paid, so all of them must be visible here.
      const invoiceIds = [...new Set((await this.allAllocations([id])).map((a) => a.invoiceId))];
      const visible = await tx.invoice.count({ where: { id: { in: invoiceIds } } });
      if (visible !== invoiceIds.length) throw new ForbiddenException('This payment also paid invoices at a location you cannot see');
      await lockRows(tx, 'invoices', invoiceIds);
      const before = await tx.payment.findFirstOrThrow({ where: { id }, include: { allocations: true } });
      if (before.voidedAt) throw new ConflictException('This payment is already void');
      await tx.payment.update({ where: { id }, data: { voidedAt: new Date(), voidedById: by, voidReason: input.reason } });
      await this.audit.record(tx, {
        entityType: 'Payment',
        entityId: id,
        action: 'void',
        before: { voidedAt: null },
        after: { voidReason: input.reason },
        locationId: before.locationId,
      });
      for (const a of before.allocations) {
        await this.changePaid(tx, a.invoiceId, -a.amountCents, by, `Payment voided: ${input.reason}`);
      }
      await this.toQuickBooks(tx, id, 'void');
    });
    return this.get(id);
  }

  /** Apply amounts to invoices of the payment's customer, never more than each one owes. */
  private async allocate(tx: Tx, payment: { id: string; customerId: string; locationId: string }, list: Allocation[], by: string): Promise<void> {
    if (!list.length) return;
    const auth = requireAuth();
    const ids = list.map((a) => a.invoiceId);
    const visible = await tx.invoice.findMany({ where: { id: { in: ids } }, select: { id: true } });
    if (visible.length !== ids.length) throw new NotFoundException('Invoice not found');
    await lockRows(tx, 'invoices', ids);
    const invoices = await tx.invoice.findMany({ where: { id: { in: ids } } });
    for (const a of list) {
      const inv = invoices.find((i) => i.id === a.invoiceId)!;
      if (inv.customerId !== payment.customerId) throw new BadRequestException(`Invoice #${inv.number} belongs to another customer`);
      if (inv.status === 'VOID') throw new ConflictException(`Invoice #${inv.number} is void`);
      // Proposed default until the client decides: only someone who works across locations pays another location's invoices.
      if (inv.locationId !== payment.locationId && !auth.permissions.has('locations.all')) {
        throw new ForbiddenException(`Invoice #${inv.number} belongs to another location`);
      }
      const owing = inv.totalCents - inv.amountPaidCents;
      if (a.amountCents > owing) throw new BadRequestException(`Invoice #${inv.number} only has ${money(owing)} owing`);
    }
    for (const a of list) {
      // Credit applied to an invoice this payment already part-paid adds to that allocation
      // (one row per payment and invoice).
      const existing = await tx.paymentAllocation.findFirst({ where: { paymentId: payment.id, invoiceId: a.invoiceId }, select: { id: true } });
      if (existing) await tx.paymentAllocation.update({ where: { id: existing.id }, data: { amountCents: { increment: a.amountCents } } });
      else await tx.paymentAllocation.create({ data: { paymentId: payment.id, invoiceId: a.invoiceId, amountCents: a.amountCents } });
      await this.changePaid(tx, a.invoiceId, a.amountCents, by, null);
    }
  }

  /** Move an invoice's paid amount, set its status, and keep its job's PAID status in step. */
  private async changePaid(tx: Tx, invoiceId: string, deltaCents: number, by: string, reason: string | null): Promise<void> {
    const inv = await tx.invoice.findFirstOrThrow({ where: { id: invoiceId }, include: { job: { select: { id: true, status: true } } } });
    const paid = inv.amountPaidCents + deltaCents;
    const status = inv.status === 'VOID' ? 'VOID' : invoiceStatusFor(inv.totalCents, paid);
    await tx.invoice.update({ where: { id: invoiceId }, data: { amountPaidCents: paid, status } });
    await this.audit.record(tx, {
      entityType: 'Invoice',
      entityId: invoiceId,
      action: 'payment',
      before: { amountPaidCents: inv.amountPaidCents, status: inv.status },
      after: { amountPaidCents: paid, status },
      locationId: inv.locationId,
    });
    const job = inv.job;
    const to = status === 'PAID' && job.status === 'INVOICED' ? 'PAID' : status !== 'PAID' && job.status === 'PAID' ? 'INVOICED' : null;
    if (!to) return;
    const why = reason ?? (to === 'PAID' ? `Invoice #${inv.number} paid` : `Invoice #${inv.number} owes money again`);
    await tx.job.update({ where: { id: job.id }, data: { status: to } });
    await tx.jobStatusChange.create({ data: { jobId: job.id, fromStatus: job.status, toStatus: to, reason: why, changedById: by } });
    await this.audit.record(tx, {
      entityType: 'Job',
      entityId: job.id,
      action: 'status',
      before: { status: job.status },
      after: { status: to, reason: why },
      locationId: inv.locationId,
    });
  }

  private async toDtos(rows: Row[]): Promise<PaymentDto[]> {
    const auth = requireAuth();
    const ids = [...new Set(rows.flatMap((r) => [r.recordedById, r.voidedById]).filter((v): v is string => !!v))];
    const users = ids.length ? await this.prisma.db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }) : [];
    const who = (id: string | null) => users.find((u) => u.id === id) ?? null;
    const every = await this.allAllocations(rows.map((r) => r.id));
    return rows.map((p) => {
      const applied = p.voidedAt ? 0 : every.filter((a) => a.paymentId === p.id).reduce((s, a) => s + a.amountCents, 0);
      return {
        id: p.id,
        locationId: p.locationId,
        locationCode: p.location.code,
        customerId: p.customerId,
        customerName: p.customer.displayName,
        method: p.method,
        amountCents: p.amountCents,
        appliedCents: applied,
        unappliedCents: p.voidedAt ? 0 : p.amountCents - applied,
        receivedAt: p.receivedAt.toISOString(),
        reference: p.reference,
        notes: p.notes,
        // An invoice at a location this user cannot see still counts in the totals but is not listed.
        allocations: p.allocations
          .filter((a) => a.invoice)
          .map((a) => ({ id: a.id, invoiceId: a.invoiceId, invoiceNumber: a.invoice.number, amountCents: a.amountCents })),
        recordedBy: who(p.recordedById),
        voidedAt: p.voidedAt?.toISOString() ?? null,
        voidedBy: who(p.voidedById),
        voidReason: p.voidReason,
        createdAt: p.createdAt.toISOString(),
        canVoid: auth.permissions.has('payments.write') && !p.voidedAt,
      };
    });
  }
}
