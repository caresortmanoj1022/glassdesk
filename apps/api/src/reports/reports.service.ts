import { Injectable } from '@nestjs/common';
import {
  agingBucket,
  APP_CONFIG,
  STATEMENT_AGING_BUCKETS,
  type SalesFigures,
  type SalesReportDto,
  type SalesReportQuery,
  type StatementAgingBucket,
  type StockValueItemDto,
  type StockValueReportDto,
  type UnpaidCustomerDto,
  type UnpaidReportDto,
} from '@glassdesk/shared';
import type { Prisma } from '@prisma/client';
import { requireAuth } from '../context/request-context';
import { startOfDay } from '../exports/csv';
import { localDate } from '../invoices/invoices.service';
import { PrismaService } from '../prisma/prisma.service';

const TZ = APP_CONFIG.defaultTimezone;
/** Ranges up to this many days are shown day by day, longer ones month by month. */
const DAILY_UP_TO = 62;

const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const dateOnly = (iso: string) => new Date(`${iso}T00:00:00Z`);
const addDays = (iso: string, n: number) => isoDate(new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000));
const toMilli = (d: Prisma.Decimal | null | undefined) => (d ? Math.round(Number(d) * 1000) : 0);
const emptyAging = () => Object.fromEntries(STATEMENT_AGING_BUCKETS.map((b) => [b, 0])) as Record<StatementAgingBucket, number>;
const zero = (): SalesFigures => ({ invoiceCount: 0, subtotalCents: 0, taxCents: 0, totalCents: 0 });

function add(f: SalesFigures, i: { subtotalCents: number; taxCents: number; totalCents: number }) {
  f.invoiceCount += 1;
  f.subtotalCents += i.subtotalCents;
  f.taxCents += i.taxCents;
  f.totalCents += i.totalCents;
}

/** Every day or month from `from` to `to`, so quiet days still show as zero. */
function periods(from: string, to: string, groupBy: 'day' | 'month'): string[] {
  const out: string[] = [];
  if (groupBy === 'day') {
    for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
    return out;
  }
  let [y, m] = from.slice(0, 7).split('-').map(Number) as [number, number];
  const last = to.slice(0, 7);
  for (;;) {
    const p = `${y}-${String(m).padStart(2, '0')}`;
    if (p > last) return out;
    out.push(p);
    m += 1;
    if (m > 12) [y, m] = [y + 1, 1];
  }
}

/**
 * Reports, built on demand from invoices, payments and the stock ledger. Everything goes
 * through the scoped client, so they cover the location in the switcher (or all of them).
 */
@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Sales by invoice date (when GST becomes owing), void invoices left out. */
  async sales(q: SalesReportQuery): Promise<SalesReportDto> {
    const db = this.prisma.db;
    const invoiceWhere: Prisma.InvoiceWhereInput = { status: { not: 'VOID' }, issueDate: { gte: dateOnly(q.from), lte: dateOnly(q.to) } };
    const [invoices, kinds, payments, locations] = await Promise.all([
      db.invoice.findMany({
        where: invoiceWhere,
        select: { locationId: true, customerId: true, issueDate: true, subtotalCents: true, taxCents: true, totalCents: true, customer: { select: { displayName: true } } },
      }),
      db.invoiceLine.groupBy({ by: ['kind'], where: { invoice: invoiceWhere }, _sum: { lineSubtotalCents: true } }),
      db.payment.aggregate({
        where: { voidedAt: null, receivedAt: { gte: startOfDay(q.from, TZ), lt: startOfDay(addDays(q.to, 1), TZ) } },
        _sum: { amountCents: true },
      }),
      this.viewedLocations(),
    ]);

    const groupBy = dayNumber(q.to) - dayNumber(q.from) < DAILY_UP_TO ? 'day' : 'month';
    const totals = zero();
    const byLocation = new Map(locations.map((l) => [l.id, { locationId: l.id, code: l.code, name: l.name, ...zero() }]));
    const byPeriod = new Map(periods(q.from, q.to, groupBy).map((p) => [p, { period: p, ...zero() }]));
    const byCustomer = new Map<string, SalesFigures & { customerId: string; name: string }>();
    for (const i of invoices) {
      add(totals, i);
      const loc = byLocation.get(i.locationId);
      if (loc) add(loc, i);
      const day = isoDate(i.issueDate);
      add(byPeriod.get(groupBy === 'day' ? day : day.slice(0, 7))!, i);
      let c = byCustomer.get(i.customerId);
      if (!c) byCustomer.set(i.customerId, (c = { customerId: i.customerId, name: i.customer.displayName, ...zero() }));
      add(c, i);
    }
    const kind = (k: 'SERVICE' | 'PART') => kinds.find((r) => r.kind === k)?._sum.lineSubtotalCents ?? 0;

    return {
      from: q.from,
      to: q.to,
      groupBy,
      totals: { ...totals, servicesCents: kind('SERVICE'), partsCents: kind('PART') },
      paymentsReceivedCents: payments._sum.amountCents ?? 0,
      byLocation: [...byLocation.values()],
      byPeriod: [...byPeriod.values()],
      topCustomers: [...byCustomer.values()].sort((a, b) => b.subtotalCents - a.subtotalCents || a.name.localeCompare(b.name)).slice(0, 10),
    };
  }

  /** What customers owe today, aged by days past each invoice's due date. */
  async unpaid(): Promise<UnpaidReportDto> {
    const asOf = localDate(TZ);
    const invoices = await this.prisma.db.invoice.findMany({
      where: { status: { in: ['ISSUED', 'PARTIALLY_PAID'] } },
      select: {
        id: true,
        number: true,
        poNumber: true,
        issueDate: true,
        dueDate: true,
        totalCents: true,
        amountPaidCents: true,
        location: { select: { code: true } },
        customer: { select: { id: true, displayName: true, phone: true, email: true } },
      },
      orderBy: [{ dueDate: 'asc' }, { number: 'asc' }],
    });

    const aging = emptyAging();
    const customers = new Map<string, UnpaidCustomerDto>();
    let invoiceCount = 0;
    for (const i of invoices) {
      const balanceCents = i.totalCents - i.amountPaidCents;
      if (balanceCents <= 0) continue;
      invoiceCount += 1;
      const daysOverdue = Math.max(0, dayNumber(asOf) - dayNumber(isoDate(i.dueDate)));
      const bucket = agingBucket(daysOverdue);
      aging[bucket] += balanceCents;
      let c = customers.get(i.customer.id);
      if (!c) {
        c = {
          customerId: i.customer.id,
          name: i.customer.displayName,
          phone: i.customer.phone,
          email: i.customer.email,
          aging: emptyAging(),
          balanceCents: 0,
          oldestDaysOverdue: 0,
          invoices: [],
        };
        customers.set(i.customer.id, c);
      }
      c.aging[bucket] += balanceCents;
      c.balanceCents += balanceCents;
      c.oldestDaysOverdue = Math.max(c.oldestDaysOverdue, daysOverdue);
      c.invoices.push({
        id: i.id,
        number: i.number,
        locationCode: i.location.code,
        poNumber: i.poNumber,
        issueDate: isoDate(i.issueDate),
        dueDate: isoDate(i.dueDate),
        totalCents: i.totalCents,
        balanceCents,
        daysOverdue,
        bucket,
      });
    }
    const list = [...customers.values()].sort((a, b) => b.balanceCents - a.balanceCents || a.name.localeCompare(b.name));
    return { asOf, invoiceCount, balanceCents: list.reduce((s, c) => s + c.balanceCents, 0), aging, customers: list };
  }

  /** Stock on hand at average cost, from the ledger, per location and part. */
  async stockValue(): Promise<StockValueReportDto> {
    const db = this.prisma.db;
    const [sums, locations] = await Promise.all([
      db.stockMovement.groupBy({ by: ['itemId', 'locationId'], _sum: { quantity: true, valueCents: true } }),
      this.viewedLocations(),
    ]);
    const rows = sums.filter((s) => toMilli(s._sum.quantity) !== 0 || (s._sum.valueCents ?? 0) !== 0);
    const items = await db.catalogItem.findMany({
      where: { id: { in: [...new Set(rows.map((r) => r.itemId))] } },
      select: { id: true, code: true, name: true, unit: true },
    });
    const itemById = new Map(items.map((i) => [i.id, i]));
    const byLocation = new Map(locations.map((l) => [l.id, { locationId: l.id, code: l.code, name: l.name, valueCents: 0, partCount: 0 }]));

    const list: StockValueItemDto[] = [];
    for (const r of rows) {
      const item = itemById.get(r.itemId);
      const loc = byLocation.get(r.locationId);
      if (!item || !loc) continue;
      const milli = toMilli(r._sum.quantity);
      const valueCents = r._sum.valueCents ?? 0;
      loc.valueCents += valueCents;
      if (milli > 0) loc.partCount += 1;
      list.push({
        itemId: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        locationId: loc.locationId,
        locationCode: loc.code,
        onHand: milli / 1000,
        unitCostCents: milli > 0 ? Math.round((valueCents * 1000) / milli) : null,
        valueCents,
      });
    }
    list.sort((a, b) => b.valueCents - a.valueCents || a.code.localeCompare(b.code) || a.locationCode.localeCompare(b.locationCode));
    const locs = [...byLocation.values()];
    return { asOf: localDate(TZ), valueCents: locs.reduce((s, l) => s + l.valueCents, 0), locations: locs, items: list };
  }

  /** The location in the switcher, or every location the user works at. */
  private viewedLocations() {
    const auth = requireAuth();
    return this.prisma.db.location.findMany({
      where: auth.activeLocationId ? { id: auth.activeLocationId } : { deletedAt: null },
      select: { id: true, code: true, name: true },
      orderBy: { name: 'asc' },
    });
  }
}
