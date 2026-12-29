import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import {
  formatCents,
  formatDate,
  INVOICE_STATUS_LABELS,
  ITEM_KIND_LABELS,
  JOB_STATUS_LABELS,
  PURCHASE_ORDER_STATUS_LABELS,
  SEARCH_LIMIT,
  searchQuerySchema,
  vehicleLabel,
  type SearchGroupDto,
  type SearchHitDto,
  type SearchKind,
  type SearchQuery,
  type SearchResultDto,
} from '@glassdesk/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { requireAuth } from '../context/request-context';
import { customerMatches } from '../customers/customers.service';
import { PrismaService } from '../prisma/prisma.service';

const insensitive = (q: string) => ({ contains: q, mode: 'insensitive' }) as const;
/** "1042" or "#1042" is a job, invoice or order number. */
const asNumber = (q: string) => (/^#?\d{1,9}$/.test(q) ? Number(q.replace('#', '')) : null);
const line = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ') || null;
/** A calendar-day column comes back as midnight UTC, so it is shown without a time-zone shift. */
const calendarDay = (d: Date) => formatDate(d.toISOString().slice(0, 10));

/**
 * The search box in the header. Each kind is searched only if the person may see that screen,
 * and through the scoped client, so jobs, invoices and orders are limited to their locations.
 */
@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search({ q }: SearchQuery): Promise<SearchResultDto> {
    const auth = requireAuth();
    const can = (p: Parameters<typeof auth.permissions.has>[0]) => auth.permissions.has(p);
    // Show which shop a record belongs to when more than one shop is in view.
    const manyShops = auth.scopeLocationIds === 'ALL' || auth.scopeLocationIds.length > 1;

    const searches: [SearchKind, boolean, () => Promise<SearchHitDto[]>][] = [
      ['job', can('jobs.read'), () => this.jobs(q, manyShops)],
      ['customer', can('customers.read'), () => this.customers(q)],
      ['invoice', can('invoices.read'), () => this.invoices(q, manyShops)],
      ['item', can('catalog.read'), () => this.items(q)],
      ['order', can('purchasing.read'), () => this.orders(q, manyShops)],
    ];
    const groups: SearchGroupDto[] = [];
    // One at a time: these run inside the request's context, and the pool is small.
    for (const [kind, allowed, run] of searches) {
      if (!allowed) continue;
      const hits = await run();
      if (hits.length) groups.push({ kind, hits: hits.slice(0, SEARCH_LIMIT), more: hits.length > SEARCH_LIMIT });
    }
    return { q, groups };
  }

  private async jobs(q: string, manyShops: boolean): Promise<SearchHitDto[]> {
    const n = asNumber(q);
    const c = insensitive(q);
    const rows = await this.prisma.db.job.findMany({
      where: {
        deletedAt: null,
        OR: [
          ...(n !== null ? [{ number: n }] : []),
          { poNumber: c },
          { legacyRef: c },
          { customer: { OR: [{ displayName: c }, { companyName: c }, { phone: c }] } },
          { vehicle: { OR: [{ vin: c }, { licensePlate: c }, { make: c }, { model: c }] } },
        ],
      },
      include: { customer: { select: { displayName: true } }, vehicle: true, location: { select: { code: true, timezone: true } } },
      orderBy: { number: 'desc' },
      take: SEARCH_LIMIT + 1,
    });
    return rows.map((j) => ({
      kind: 'job',
      id: j.id,
      title: `Job #${j.number} · ${j.customer.displayName}`,
      detail: line(
        j.vehicle && vehicleLabel(j.vehicle),
        j.vehicle?.licensePlate,
        JOB_STATUS_LABELS[j.status],
        j.scheduledStart && formatDate(j.scheduledStart, j.location.timezone),
        j.poNumber && `PO ${j.poNumber}`,
        manyShops && j.location.code,
      ),
    }));
  }

  private async customers(q: string): Promise<SearchHitDto[]> {
    const c = insensitive(q);
    const rows = await this.prisma.db.customer.findMany({
      where: { deletedAt: null, OR: await customerMatches(this.prisma, q) },
      include: {
        // The vehicle that matched, when the search was a plate or VIN.
        vehicles: { where: { deletedAt: null, OR: [{ vin: c }, { licensePlate: c }] }, take: 1 },
      },
      orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
      take: SEARCH_LIMIT + 1,
    });
    return rows.map((r) => {
      const v = r.vehicles[0];
      return {
        kind: 'customer',
        id: r.id,
        title: r.displayName,
        detail: v ? line(vehicleLabel(v), v.licensePlate, v.vin) : line(r.type === 'BUSINESS' ? 'Business' : null, r.phone, r.email),
      };
    });
  }

  private async invoices(q: string, manyShops: boolean): Promise<SearchHitDto[]> {
    const n = asNumber(q);
    const c = insensitive(q);
    const rows = await this.prisma.db.invoice.findMany({
      where: { OR: [...(n !== null ? [{ number: n }] : []), { poNumber: c }, { billToName: c }] },
      include: { location: { select: { code: true } } },
      orderBy: { number: 'desc' },
      take: SEARCH_LIMIT + 1,
    });
    return rows.map((i) => ({
      kind: 'invoice',
      id: i.id,
      title: `Invoice #${i.number} · ${i.billToName}`,
      detail: line(
        INVOICE_STATUS_LABELS[i.status],
        formatCents(i.totalCents),
        calendarDay(i.issueDate),
        i.poNumber && `PO ${i.poNumber}`,
        manyShops && i.location.code,
      ),
    }));
  }

  private async items(q: string): Promise<SearchHitDto[]> {
    const c = insensitive(q);
    const rows = await this.prisma.db.catalogItem.findMany({
      where: { deletedAt: null, OR: [{ code: c }, { name: c }] },
      orderBy: [{ isActive: 'desc' }, { code: 'asc' }],
      take: SEARCH_LIMIT + 1,
    });
    return rows.map((i) => ({
      kind: 'item',
      id: i.id,
      title: `${i.code} · ${i.name}`,
      detail: line(ITEM_KIND_LABELS[i.kind], formatCents(i.defaultPriceCents), !i.isActive && 'Not on new jobs'),
      code: i.code,
      tracksStock: i.trackInventory,
    }));
  }

  private async orders(q: string, manyShops: boolean): Promise<SearchHitDto[]> {
    const n = asNumber(q);
    const c = insensitive(q);
    const rows = await this.prisma.db.purchaseOrder.findMany({
      where: { OR: [...(n !== null ? [{ number: n }] : []), { supplierReference: c }, { supplier: { name: c } }] },
      include: { supplier: { select: { name: true } }, location: { select: { code: true } } },
      orderBy: { number: 'desc' },
      take: SEARCH_LIMIT + 1,
    });
    return rows.map((o) => ({
      kind: 'order',
      id: o.id,
      title: `Order #${o.number} · ${o.supplier.name}`,
      detail: line(
        PURCHASE_ORDER_STATUS_LABELS[o.status],
        o.expectedDate && `expected ${calendarDay(o.expectedDate)}`,
        o.supplierReference && `ref ${o.supplierReference}`,
        manyShops && o.location.code,
      ),
    }));
  }
}

@Controller('search')
export class SearchController {
  constructor(private readonly service: SearchService) {}

  /** Any signed-in person; each kind of record is checked against their permissions. */
  @Get()
  search(@Query(new ZodValidationPipe(searchQuerySchema)) q: SearchQuery): Promise<SearchResultDto> {
    return this.service.search(q);
  }
}

@Module({ controllers: [SearchController], providers: [SearchService] })
export class SearchModule {}
