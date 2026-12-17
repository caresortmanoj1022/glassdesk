import { Injectable } from '@nestjs/common';
import { APP_CONFIG, JOB_STATUS_LABELS, PAYMENT_METHOD_LABELS, type CustomerType, type ExportQuery } from '@glassdesk/shared';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { dollars, localDateTime, startOfDay, toCsv } from './csv';

const TZ = APP_CONFIG.defaultTimezone;
const CUSTOMER_TYPE: Record<CustomerType, string> = { RETAIL: 'Retail', BUSINESS: 'Business account' };

/** The day after `date`, as YYYY-MM-DD (the range end is inclusive). */
function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function range(q: ExportQuery) {
  if (!q.from && !q.to) return undefined;
  return {
    ...(q.from ? { gte: startOfDay(q.from, TZ) } : {}),
    ...(q.to ? { lt: startOfDay(nextDay(q.to), TZ) } : {}),
  };
}

/**
 * Spreadsheet exports. Everything goes through the scoped client, so a manager gets their
 * location's jobs and payments, and the owner gets the location picked in the switcher (or all).
 */
@Injectable()
export class ExportsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Part of the file name: the location being viewed, or "all". */
  async scopeLabel(): Promise<string> {
    const id = requireAuth().activeLocationId;
    if (!id) return 'all';
    const l = await this.prisma.db.location.findFirst({ where: { id }, select: { code: true } });
    return l?.code ?? 'all';
  }

  async customers(): Promise<string> {
    const rows = await this.prisma.db.customer.findMany({
      where: { deletedAt: null },
      include: { priceTier: { select: { name: true } } },
      orderBy: { displayName: 'asc' },
    });
    return toCsv(
      ['Name', 'Type', 'Company', 'First name', 'Last name', 'Email', 'Phone', 'Other phone', 'Address', 'Address line 2', 'City', 'Province', 'Postal code', 'GST number', 'Tax exempt', 'Price level', 'Payment terms (days)', 'PO required', 'Notes', 'Created', 'Old system ref'],
      rows.map((c) => [
        c.displayName,
        CUSTOMER_TYPE[c.type],
        c.companyName,
        c.firstName,
        c.lastName,
        c.email,
        c.phone,
        c.altPhone,
        c.addressLine1,
        c.addressLine2,
        c.city,
        c.province,
        c.postalCode,
        c.gstNumber,
        c.taxExempt,
        c.priceTier?.name,
        c.paymentTermsDays,
        c.poRequired,
        c.notes,
        localDateTime(c.createdAt, TZ),
        c.legacyRef,
      ]),
    );
  }

  /** Jobs created in the range. */
  async jobs(q: ExportQuery): Promise<string> {
    const rows = await this.prisma.db.job.findMany({
      where: { deletedAt: null, ...(range(q) ? { createdAt: range(q) } : {}) },
      include: {
        location: { select: { code: true } },
        customer: { select: { displayName: true } },
        vehicle: { select: { year: true, make: true, model: true, trim: true, vin: true, licensePlate: true } },
        assignedUser: { select: { name: true } },
        invoices: { select: { number: true, status: true } },
      },
      orderBy: { number: 'asc' },
    });
    return toCsv(
      ['Job #', 'Status', 'Location', 'Customer', 'Vehicle', 'VIN', 'Plate', 'PO number', 'Scheduled', 'Completed', 'Assigned to', 'Subtotal', 'GST', 'Total', 'Invoice #', 'Created', 'Old system ref'],
      rows.map((j) => {
        const v = j.vehicle;
        const invoice = j.invoices.find((i) => i.status !== 'VOID') ?? null;
        return [
          j.number,
          JOB_STATUS_LABELS[j.status],
          j.location.code,
          j.customer.displayName,
          v ? [v.year, v.make, v.model, v.trim].filter(Boolean).join(' ') : null,
          v?.vin,
          v?.licensePlate,
          j.poNumber,
          localDateTime(j.scheduledStart, TZ),
          localDateTime(j.completedAt, TZ),
          j.assignedUser?.name,
          dollars(j.subtotalCents),
          dollars(j.taxCents),
          dollars(j.totalCents),
          invoice?.number,
          localDateTime(j.createdAt, TZ),
          j.legacyRef,
        ];
      }),
    );
  }

  /** Payments received in the range, void ones included and marked. */
  async payments(q: ExportQuery): Promise<string> {
    const rows = await this.prisma.db.payment.findMany({
      where: range(q) ? { receivedAt: range(q) } : {},
      include: {
        location: { select: { code: true } },
        customer: { select: { displayName: true } },
        allocations: { select: { amountCents: true, invoice: { select: { number: true } } } },
      },
      orderBy: { receivedAt: 'asc' },
    });
    const users = await this.prisma.db.user.findMany({
      where: { id: { in: [...new Set(rows.map((p) => p.recordedById))] } },
      select: { id: true, name: true },
    });
    const name = new Map(users.map((u) => [u.id, u.name]));
    return toCsv(
      ['Received', 'Location', 'Customer', 'Method', 'Reference', 'Amount', 'Applied to invoices', 'Not yet applied', 'Invoice #s', 'Status', 'Void reason', 'Recorded by', 'Notes'],
      rows.map((p) => {
        // Allocations are shown as far as the invoices are visible from the location being viewed.
        const applied = p.allocations.reduce((t, a) => t + a.amountCents, 0);
        return [
          localDateTime(p.receivedAt, TZ),
          p.location.code,
          p.customer.displayName,
          PAYMENT_METHOD_LABELS[p.method],
          p.reference,
          dollars(p.amountCents),
          dollars(applied),
          dollars(p.amountCents - applied),
          p.allocations.map((a) => a.invoice.number).sort((a, b) => a - b).join(' '),
          p.voidedAt ? 'Void' : 'Received',
          p.voidReason,
          name.get(p.recordedById) ?? null,
          p.notes,
        ];
      }),
    );
  }
}
