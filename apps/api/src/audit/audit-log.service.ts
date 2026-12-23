import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  APP_CONFIG,
  auditActionLabel,
  auditChanges,
  auditEntityLabel,
  formatCents,
  type AuditLogDto,
  type AuditPersonDto,
  type AuditQuery,
  type Paginated,
} from '@glassdesk/shared';
import { requireAuth } from '../context/request-context';
import { localDateTime, startOfDay, toCsv } from '../exports/csv';
import { PrismaService } from '../prisma/prisma.service';

const TZ = APP_CONFIG.defaultTimezone;
/** Rows in one CSV download. The screen pages through everything; a spreadsheet stops here. */
export const AUDIT_EXPORT_LIMIT = 10_000;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Json) : {});
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Kinds of record known by a number ("Job #1042"), and the table to look it up in. */
const NUMBERED = ['Job', 'Invoice', 'PurchaseOrder', 'StockCount', 'StockTransfer'] as const;
type Numbered = (typeof NUMBERED)[number];
const NUMBERED_LABEL: Record<Numbered, string> = {
  Job: 'Job',
  Invoice: 'Invoice',
  PurchaseOrder: 'Order',
  StockCount: 'Stock count',
  StockTransfer: 'Transfer',
};

function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

type Row = Prisma.AuditLogGetPayload<object>;

/** Numbers, part codes and names the entries refer to but don't all carry themselves. */
interface Lookups {
  numbers: Map<string, number>;
  items: Map<string, { code: string; name: string }>;
  people: Map<string, string>;
}

/**
 * The activity log as people read it: filtered, labelled and linked. Reads go through the
 * scoped client, so a manager only sees entries from their location and the owner sees the
 * location picked in the switcher (or everything).
 */
@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  private where(q: AuditQuery): Prisma.AuditLogWhereInput {
    return {
      entityType: q.entityType,
      entityId: q.entityId,
      action: q.action,
      ...(q.userId ? { OR: [{ userId: q.userId }, { actingUserId: q.userId }] } : {}),
      ...(q.from || q.to
        ? { occurredAt: { ...(q.from ? { gte: startOfDay(q.from, TZ) } : {}), ...(q.to ? { lt: startOfDay(nextDay(q.to), TZ) } : {}) } }
        : {}),
    };
  }

  async list(q: AuditQuery): Promise<Paginated<AuditLogDto>> {
    const rows = await this.prisma.db.auditLog.findMany({
      where: { ...this.where(q), ...(q.cursor ? { id: { lt: BigInt(q.cursor) } } : {}) },
      orderBy: { id: 'desc' },
      take: q.limit + 1,
    });
    const page = rows.slice(0, q.limit);
    const lookups = await this.lookups(page);
    return {
      items: page.map((r) => this.toDto(r, lookups)),
      nextCursor: rows.length > q.limit ? page[page.length - 1]!.id.toString() : null,
    };
  }

  /** Everyone who did something in the entries the caller can see, for the person filter. */
  async people(): Promise<AuditPersonDto[]> {
    const [users, acting] = await Promise.all([
      this.prisma.db.auditLog.findMany({ where: { userId: { not: null } }, distinct: ['userId'], select: { userId: true } }),
      this.prisma.db.auditLog.findMany({ where: { actingUserId: { not: null } }, distinct: ['actingUserId'], select: { actingUserId: true } }),
    ]);
    const ids = [...new Set([...users.map((u) => u.userId), ...acting.map((u) => u.actingUserId)].filter((v): v is string => !!v))];
    const names = await this.names(ids);
    return [...names].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }

  async csv(q: AuditQuery): Promise<string> {
    const rows = await this.prisma.db.auditLog.findMany({ where: this.where(q), orderBy: { id: 'desc' }, take: AUDIT_EXPORT_LIMIT });
    const lookups = await this.lookups(rows);
    const locations = new Map((await this.prisma.db.location.findMany({ select: { id: true, name: true } })).map((l) => [l.id, l.name]));
    return toCsv(
      ['When', 'Who', 'On account', 'Location', 'Action', 'Record type', 'Record', 'Changes'],
      rows.map((r) => {
        const d = this.toDto(r, lookups);
        return [
          localDateTime(r.occurredAt, TZ),
          d.actingUserName ?? d.userName ?? 'System',
          d.actingUserName ? d.userName : null,
          r.locationId ? (locations.get(r.locationId) ?? null) : null,
          auditActionLabel(r.action),
          auditEntityLabel(r.entityType),
          d.label,
          auditChanges(r.before, r.after)
            .map((c) => `${c.label}: ${c.from} → ${c.to}`)
            .join('; ') || null,
        ];
      }),
    );
  }

  /** "audit-NIS-from-2026-12-01.csv"; "all" when viewing every location. */
  async fileName(q: AuditQuery): Promise<string> {
    const id = requireAuth().activeLocationId;
    const code = id ? ((await this.prisma.db.location.findFirst({ where: { id }, select: { code: true } }))?.code ?? 'all') : 'all';
    return [`activity-log-${code}`, q.from && `from-${q.from}`, q.to && `to-${q.to}`].filter(Boolean).join('-') + '.csv';
  }

  // ───────── labels and links

  private async lookups(rows: Row[]): Promise<Lookups> {
    const wanted: Record<Numbered, Set<string>> = { Job: new Set(), Invoice: new Set(), PurchaseOrder: new Set(), StockCount: new Set(), StockTransfer: new Set() };
    const itemIds = new Set<string>();
    for (const r of rows) {
      const m = { ...obj(r.before), ...obj(r.after) };
      if ((NUMBERED as readonly string[]).includes(r.entityType) && num(m.number) === null) wanted[r.entityType as Numbered].add(r.entityId);
      if ((r.entityType === 'JobNote' || r.entityType === 'JobPhoto') && str(m.jobId)) wanted.Job.add(str(m.jobId)!);
      if (r.entityType === 'StockMovement' && str(m.itemId)) itemIds.add(str(m.itemId)!);
      if (r.entityType === 'StockSetting') itemIds.add(r.entityId);
    }
    const uuids = (s: Set<string>) => [...s].filter((v) => /^[0-9a-f-]{36}$/i.test(v));
    const pick = { id: true, number: true } as const;
    const db = this.prisma.db;
    const [jobs, invoices, orders, counts, transfers, items, people] = await Promise.all([
      wanted.Job.size ? db.job.findMany({ where: { id: { in: uuids(wanted.Job) } }, select: pick }) : [],
      wanted.Invoice.size ? db.invoice.findMany({ where: { id: { in: uuids(wanted.Invoice) } }, select: pick }) : [],
      wanted.PurchaseOrder.size ? db.purchaseOrder.findMany({ where: { id: { in: uuids(wanted.PurchaseOrder) } }, select: pick }) : [],
      wanted.StockCount.size ? db.stockCount.findMany({ where: { id: { in: uuids(wanted.StockCount) } }, select: pick }) : [],
      wanted.StockTransfer.size ? db.stockTransfer.findMany({ where: { id: { in: uuids(wanted.StockTransfer) } }, select: pick }) : [],
      itemIds.size ? db.catalogItem.findMany({ where: { id: { in: uuids(itemIds) } }, select: { id: true, code: true, name: true } }) : [],
      // Sign-ins and PIN entries carry no name of their own: the record is the user.
      this.names([...new Set(rows.flatMap((r) => [r.userId, r.actingUserId, r.entityType === 'User' ? r.entityId : null]).filter((v): v is string => !!v && /^[0-9a-f-]{36}$/i.test(v)))]),
    ]);
    return {
      numbers: new Map([...jobs, ...invoices, ...orders, ...counts, ...transfers].map((x) => [x.id, x.number])),
      items: new Map(items.map((i) => [i.id, { code: i.code, name: i.name }])),
      people,
    };
  }

  private async names(ids: string[]): Promise<Map<string, string>> {
    if (!ids.length) return new Map();
    // System client: display names only, for people who acted in entries the caller can already
    // see. A manager may not otherwise see an owner or a technician from another location.
    const users = await this.prisma.system.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
    return new Map(users.map((u) => [u.id, u.name]));
  }

  private toDto(r: Row, l: Lookups): AuditLogDto {
    const { label, link } = describe(r, l);
    return {
      id: r.id.toString(),
      occurredAt: r.occurredAt.toISOString(),
      userId: r.userId,
      userName: r.userId ? (l.people.get(r.userId) ?? null) : null,
      actingUserId: r.actingUserId,
      actingUserName: r.actingUserId ? (l.people.get(r.actingUserId) ?? null) : null,
      locationId: r.locationId,
      entityType: r.entityType,
      entityId: r.entityId,
      action: r.action,
      label,
      link,
      before: r.before,
      after: r.after,
    };
  }
}

/** What an entry is about, in words, and where to see it in the app. */
export function describe(r: Pick<Row, 'entityType' | 'entityId' | 'before' | 'after'>, l: Lookups): { label: string; link: string | null } {
  const m = { ...obj(r.before), ...obj(r.after) };
  const id = r.entityId;
  const kind = auditEntityLabel(r.entityType);
  const named = (name: string | null) => (name ? `${kind} ${name}` : kind);
  const numbered = (type: Numbered, recordId: string, value: unknown) => {
    const n = num(value) ?? l.numbers.get(recordId) ?? null;
    return n !== null ? `${NUMBERED_LABEL[type]} #${n}` : NUMBERED_LABEL[type];
  };
  const item = (itemId: string | null) => (itemId ? l.items.get(itemId) : undefined);

  switch (r.entityType) {
    case 'Job':
      return { label: numbered('Job', id, m.number), link: `/jobs/${id}` };
    case 'JobNote':
    case 'JobPhoto': {
      const jobId = str(m.jobId);
      const job = jobId ? numbered('Job', jobId, null) : null;
      const what = r.entityType === 'JobNote' ? 'Note' : 'Photo';
      return { label: job ? `${what} on ${job.replace('Job', 'job')}` : kind, link: jobId ? `/jobs/${jobId}` : null };
    }
    case 'Invoice':
      return { label: numbered('Invoice', id, m.number), link: `/invoices/${id}` };
    case 'PurchaseOrder':
      return { label: numbered('PurchaseOrder', id, m.number), link: `/ordering/${id}` };
    case 'StockCount':
      return { label: numbered('StockCount', id, m.number), link: `/stock/counts/${id}` };
    case 'StockTransfer':
      return { label: numbered('StockTransfer', id, m.number), link: `/stock/transfers/${id}` };
    case 'Customer':
      return { label: named(str(m.displayName) ?? str(m.companyName)), link: `/customers/${id}` };
    case 'Vehicle': {
      const name = [num(m.year), str(m.make), str(m.model)].filter(Boolean).join(' ') || str(m.vin);
      const customerId = str(m.customerId);
      return { label: named(name), link: customerId ? `/customers/${customerId}` : null };
    }
    case 'Payment': {
      const amount = num(m.amountCents);
      const customerId = str(m.customerId);
      return { label: amount !== null ? `Payment of ${formatCents(amount)}` : kind, link: customerId ? `/customers/${customerId}` : null };
    }
    case 'CatalogItem': {
      const code = str(m.code);
      return { label: named([code, str(m.name)].filter(Boolean).join(' ') || null), link: '/price-list' };
    }
    case 'PriceTier':
    case 'Disclaimer':
    case 'TaxRate':
      return { label: named(str(m.name)), link: '/price-list' };
    case 'Supplier':
      return { label: named(str(m.name)), link: '/ordering/suppliers' };
    case 'Location':
      return { label: named(str(m.name)), link: '/settings/locations' };
    case 'User':
      return { label: named(str(m.name) ?? l.people.get(id) ?? str(m.email)), link: '/settings/users' };
    case 'BusinessSettings':
      return { label: kind, link: '/settings/business' };
    case 'StockMovement': {
      const itemId = str(m.itemId);
      const it = item(itemId);
      return { label: it ? `Stock of ${it.code}` : kind, link: itemId ? `/stock/${itemId}` : null };
    }
    case 'StockSetting': {
      const it = item(id);
      return { label: it ? `Low-stock level of ${it.code}` : kind, link: `/stock/${id}` };
    }
    default:
      return { label: kind, link: null };
  }
}
