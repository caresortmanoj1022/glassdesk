import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  APP_CONFIG,
  INVOICE_PAGE_SIZE,
  type InvoiceCreateInput,
  type InvoiceDto,
  type InvoiceListQuery,
  type InvoiceSummaryDto,
  type InvoiceVoidInput,
  type Paginated,
} from '@glassdesk/shared';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { lockRows } from '../prisma/row-lock';
import { QuickBooksOutbox } from '../quickbooks/quickbooks.queue';
import { SequencesService } from '../sequences/sequences.service';

const summaryInclude = {
  location: { select: { code: true } },
  job: { select: { number: true } },
} satisfies Prisma.InvoiceInclude;

const detailInclude = {
  ...summaryInclude,
  location: {
    select: { code: true, name: true, addressLine1: true, addressLine2: true, city: true, province: true, postalCode: true, phone: true, email: true },
  },
  lines: { orderBy: { sortOrder: 'asc' } },
  allocations: {
    include: { payment: { select: { id: true, method: true, reference: true, receivedAt: true, amountCents: true, voidedAt: true } } },
    orderBy: { createdAt: 'desc' },
  },
} satisfies Prisma.InvoiceInclude;

type SummaryRow = Prisma.InvoiceGetPayload<{ include: typeof summaryInclude }>;
type DetailRow = Prisma.InvoiceGetPayload<{ include: typeof detailInclude }>;

/** Today's date (YYYY-MM-DD) on the wall calendar of a time zone. */
export function localDate(timeZone: string, at = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
}

/** A YYYY-MM-DD date as stored in a Postgres `date` column. */
function dateOnly(iso: string, plusDays = 0): Date {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plusDays);
  return d;
}

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export function addressLines(a: { addressLine1: string | null; addressLine2: string | null; city: string | null; province: string | null; postalCode: string | null }): string[] {
  const cityLine = [a.city, a.province].filter(Boolean).join(', ') + (a.postalCode ? `  ${a.postalCode}` : '');
  return [a.addressLine1, a.addressLine2, cityLine.trim()].filter((l): l is string => !!l);
}

function toSummary(i: SummaryRow, today: string): InvoiceSummaryDto {
  const balanceCents = i.status === 'VOID' ? 0 : i.totalCents - i.amountPaidCents;
  return {
    id: i.id,
    number: i.number,
    status: i.status,
    locationId: i.locationId,
    locationCode: i.location.code,
    jobId: i.jobId,
    jobNumber: i.job.number,
    customerId: i.customerId,
    billToName: i.billToName,
    poNumber: i.poNumber,
    issueDate: isoDate(i.issueDate),
    dueDate: isoDate(i.dueDate),
    totalCents: i.totalCents,
    amountPaidCents: i.amountPaidCents,
    balanceCents,
    overdue: balanceCents > 0 && isoDate(i.dueDate) < today,
  };
}

/**
 * Invoices are snapshots of a completed job: lines, tax, customer and vehicle are copied
 * when the invoice is issued and never recalculated. They are voided, never deleted.
 * Location filtering comes from the scoped client (`prisma.db`).
 */
@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sequences: SequencesService,
    private readonly quickbooks: QuickBooksOutbox,
  ) {}

  async list(q: InvoiceListQuery): Promise<Paginated<InvoiceSummaryDto>> {
    const today = localDate(APP_CONFIG.defaultTimezone);
    const where: Prisma.InvoiceWhereInput = {
      ...(q.status.length ? { status: { in: q.status } } : {}),
      ...(q.customerId ? { customerId: q.customerId } : {}),
      ...(q.overdue ? { status: { in: ['ISSUED', 'PARTIALLY_PAID'] }, dueDate: { lt: dateOnly(today) } } : {}),
    };
    if (q.q) {
      const contains = { contains: q.q, mode: 'insensitive' } as const;
      const n = /^#?\d{1,9}$/.test(q.q) ? Number(q.q.replace('#', '')) : null;
      where.OR = [...(n !== null ? [{ number: n }] : []), { poNumber: contains }, { billToName: contains }];
    }
    const rows = await this.prisma.db.invoice.findMany({
      where,
      include: summaryInclude,
      orderBy: [{ number: 'desc' }],
      skip: q.cursor,
      take: INVOICE_PAGE_SIZE + 1,
    });
    const more = rows.length > INVOICE_PAGE_SIZE;
    return {
      items: rows.slice(0, INVOICE_PAGE_SIZE).map((r) => toSummary(r, today)),
      nextCursor: more ? String(q.cursor + INVOICE_PAGE_SIZE) : null,
    };
  }

  async get(id: string): Promise<InvoiceDto> {
    const row = await this.prisma.db.invoice.findFirst({ where: { id }, include: detailInclude });
    if (!row) throw new NotFoundException('Invoice not found');
    return this.toDetail(row);
  }

  /** Issue the invoice for a completed job and mark the job invoiced, in one transaction. */
  async createFromJob(jobId: string, input: InvoiceCreateInput): Promise<InvoiceDto> {
    const auth = requireAuth();
    const by = auth.actingUserId ?? auth.userId;
    let id: string;
    try {
      id = await this.prisma.db.$transaction(async (tx) => {
        // Status changes and edits to this job wait until the invoice is made from its lines.
        await lockRows(tx, 'jobs', [jobId]);
        const job = await tx.job.findFirst({
          where: { id: jobId, deletedAt: null },
          include: {
            lines: { orderBy: { sortOrder: 'asc' } },
            customer: true,
            vehicle: true,
            location: { select: { timezone: true } },
            invoices: { where: { status: { not: 'VOID' } }, select: { number: true } },
          },
        });
        if (!job) throw new NotFoundException('Job not found');
        if (job.invoices[0]) throw new ConflictException(`This job already has invoice #${job.invoices[0].number}`);
        if (job.status !== 'COMPLETED') throw new ConflictException('Only completed jobs can be invoiced');
        if (job.lines.length === 0) throw new BadRequestException('Add the work to the job before invoicing it');
        if (job.customer.poRequired && !job.poNumber) {
          throw new BadRequestException(`${job.customer.displayName} needs a PO number on every invoice. Add it to the job first.`);
        }

        const settings = await tx.businessSettings.findUnique({ where: { id: 1 }, include: { defaultDisclaimer: true } });
        // Disclaimers of the items on the job (e.g. calibration terms), then the business default.
        const itemIds = job.lines.map((l) => l.catalogItemId).filter((v): v is string => !!v);
        const items = itemIds.length
          ? await tx.catalogItem.findMany({ where: { id: { in: itemIds } }, select: { disclaimer: { select: { body: true, deletedAt: true } } } })
          : [];
        const disclaimers = [
          ...new Set([
            ...items.map((i) => (i.disclaimer && !i.disclaimer.deletedAt ? i.disclaimer.body : null)),
            settings?.defaultDisclaimer && !settings.defaultDisclaimer.deletedAt ? settings.defaultDisclaimer.body : null,
          ]),
        ].filter((v): v is string => !!v);

        const issued = localDate(job.location.timezone);
        const c = job.customer;
        const v = job.vehicle;
        const number = await this.sequences.next(tx, 'invoice');
        const invoice = await tx.invoice.create({
          data: {
            number,
            locationId: job.locationId,
            jobId: job.id,
            customerId: c.id,
            issueDate: dateOnly(issued),
            // No terms on the account means due on receipt.
            dueDate: dateOnly(issued, c.paymentTermsDays ?? 0),
            poNumber: job.poNumber,
            customerGstNumber: job.customerGstNumber ?? c.gstNumber,
            businessGstNumber: settings?.gstNumber ?? null,
            billToName: c.displayName,
            billToAddress: addressLines({ ...c }).join('\n') || null,
            billToEmail: c.email,
            vehicleDescription: v ? [v.year, v.make, v.model].filter(Boolean).join(' ') || null : null,
            vin: v?.vin ?? null,
            disclaimerText: disclaimers.join('\n\n') || null,
            notes: input.notes ?? null,
            // Copied from the job, never recalculated from today's rates.
            subtotalCents: job.subtotalCents,
            taxCents: job.taxCents,
            totalCents: job.totalCents,
            createdById: by,
          },
        });
        await tx.invoiceLine.createMany({
          data: job.lines.map((l) => ({
            invoiceId: invoice.id,
            sortOrder: l.sortOrder,
            kind: l.kind,
            code: l.code,
            description: l.description,
            quantity: l.quantity,
            unitPriceCents: l.unitPriceCents,
            taxable: l.taxable,
            taxCode: l.taxCode,
            taxRateBps: l.taxRateBps,
            lineSubtotalCents: l.lineSubtotalCents,
            lineTaxCents: l.lineTaxCents,
            lineTotalCents: l.lineTotalCents,
          })),
        });
        await tx.job.update({ where: { id: job.id }, data: { status: 'INVOICED' } });
        await tx.jobStatusChange.create({
          data: { jobId: job.id, fromStatus: job.status, toStatus: 'INVOICED', reason: `Invoice #${number}`, changedById: by },
        });
        await this.audit.record(tx, { entityType: 'Invoice', entityId: invoice.id, action: 'create', after: invoice, locationId: job.locationId });
        await this.quickbooks.record(tx, {
          entityType: 'Invoice',
          entityId: invoice.id,
          action: 'send',
          locationId: invoice.locationId,
          label: `Invoice #${invoice.number} · ${invoice.billToName}`,
          day: invoice.issueDate.toISOString().slice(0, 10),
        });
        await this.audit.record(tx, {
          entityType: 'Job',
          entityId: job.id,
          action: 'status',
          before: { status: job.status },
          after: { status: 'INVOICED', reason: `Invoice #${number}` },
          locationId: job.locationId,
        });
        return invoice.id;
      });
    } catch (e) {
      // Two people pressing "Create invoice" at once: the partial unique index lets only one through.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('This job has just been invoiced by someone else');
      }
      throw e;
    }
    return this.get(id);
  }

  /** Void an unpaid invoice. The job goes back to completed so it can be fixed and invoiced again. */
  async void(id: string, input: InvoiceVoidInput): Promise<InvoiceDto> {
    const auth = requireAuth();
    const by = auth.actingUserId ?? auth.userId;
    await this.prisma.db.$transaction(async (tx) => {
      const found = await tx.invoice.findFirst({ where: { id }, select: { jobId: true } });
      if (!found) throw new NotFoundException('Invoice not found');
      // A payment arriving at the same moment waits, so it is either counted here or refused.
      await lockRows(tx, 'invoices', [id]);
      await lockRows(tx, 'jobs', [found.jobId]);
      const before = await tx.invoice.findFirstOrThrow({ where: { id }, include: { job: { select: { status: true } } } });
      if (before.status === 'VOID') throw new ConflictException('This invoice is already void');
      if (before.amountPaidCents > 0) throw new ConflictException('This invoice has payments on it. Void or move the payments first.');
      const row = await tx.invoice.update({
        where: { id },
        data: { status: 'VOID', voidedAt: new Date(), voidedById: by, voidReason: input.reason },
      });
      await this.audit.record(tx, {
        entityType: 'Invoice',
        entityId: id,
        action: 'void',
        before: { status: before.status },
        after: { status: row.status, voidReason: input.reason },
        locationId: before.locationId,
      });
      await this.quickbooks.record(tx, {
        entityType: 'Invoice',
        entityId: id,
        action: 'void',
        locationId: before.locationId,
        label: `Void invoice #${before.number} · ${before.billToName}`,
        day: before.issueDate.toISOString().slice(0, 10),
      });
      if (before.job.status === 'INVOICED') {
        const reason = `Invoice #${before.number} voided: ${input.reason}`;
        await tx.job.update({ where: { id: before.jobId }, data: { status: 'COMPLETED' } });
        await tx.jobStatusChange.create({
          data: { jobId: before.jobId, fromStatus: 'INVOICED', toStatus: 'COMPLETED', reason, changedById: by },
        });
        await this.audit.record(tx, {
          entityType: 'Job',
          entityId: before.jobId,
          action: 'status',
          before: { status: 'INVOICED' },
          after: { status: 'COMPLETED', reason },
          locationId: before.locationId,
        });
      }
    });
    return this.get(id);
  }

  private async toDetail(i: DetailRow): Promise<InvoiceDto> {
    const auth = requireAuth();
    const ids = [i.createdById, i.voidedById].filter((v): v is string => !!v);
    const [users, settings] = await Promise.all([
      this.prisma.db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }),
      this.prisma.db.businessSettings.findUnique({ where: { id: 1 }, select: { displayName: true } }),
    ]);
    const who = (id: string | null) => users.find((u) => u.id === id) ?? null;
    const breakdown = new Map<string, { taxCode: string | null; taxRateBps: number; taxCents: number }>();
    for (const l of i.lines) {
      if (!l.lineTaxCents) continue;
      const key = `${l.taxCode ?? ''}|${l.taxRateBps}`;
      const b = breakdown.get(key) ?? { taxCode: l.taxCode, taxRateBps: l.taxRateBps, taxCents: 0 };
      b.taxCents += l.lineTaxCents;
      breakdown.set(key, b);
    }
    return {
      ...toSummary(i, localDate(APP_CONFIG.defaultTimezone)),
      issuer: {
        businessName: settings?.displayName ?? APP_CONFIG.clientBrand.name,
        locationName: i.location.name,
        addressLines: addressLines(i.location),
        phone: i.location.phone,
        email: i.location.email,
      },
      customerGstNumber: i.customerGstNumber,
      businessGstNumber: i.businessGstNumber,
      billToAddress: i.billToAddress,
      billToEmail: i.billToEmail,
      vehicleDescription: i.vehicleDescription,
      vin: i.vin,
      disclaimerText: i.disclaimerText,
      notes: i.notes,
      subtotalCents: i.subtotalCents,
      taxCents: i.taxCents,
      taxBreakdown: [...breakdown.values()],
      lines: i.lines.map((l) => ({
        id: l.id,
        sortOrder: l.sortOrder,
        kind: l.kind,
        code: l.code,
        description: l.description,
        quantity: l.quantity.toString(),
        unitPriceCents: l.unitPriceCents,
        taxable: l.taxable,
        taxCode: l.taxCode,
        taxRateBps: l.taxRateBps,
        lineSubtotalCents: l.lineSubtotalCents,
        lineTaxCents: l.lineTaxCents,
        lineTotalCents: l.lineTotalCents,
      })),
      voidedAt: i.voidedAt?.toISOString() ?? null,
      voidedBy: who(i.voidedById),
      voidReason: i.voidReason,
      createdBy: who(i.createdById),
      createdAt: i.createdAt.toISOString(),
      canVoid: auth.permissions.has('invoices.write') && i.status !== 'VOID' && i.amountPaidCents === 0,
      // Every payment on this invoice, including one the owner took at another location: it is
      // what paid this invoice, so whoever can see the invoice sees how it was paid.
      payments: i.allocations.map((a) => ({
        paymentId: a.payment.id,
        method: a.payment.method,
        reference: a.payment.reference,
        receivedAt: a.payment.receivedAt.toISOString(),
        amountCents: a.amountCents,
        paymentAmountCents: a.payment.amountCents,
        voided: !!a.payment.voidedAt,
      })),
      canPay: auth.permissions.has('payments.write') && i.status !== 'VOID' && i.totalCents > i.amountPaidCents,
    };
  }
}
