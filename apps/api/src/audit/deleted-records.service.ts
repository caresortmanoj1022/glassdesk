import { Injectable } from '@nestjs/common';
import { JOB_STATUS_LABELS, ROLE_LABELS, type DeletedRecordDto, type DeletedRecordType, type DeletedRecordsQuery, type Permission } from '@glassdesk/shared';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';

/** Most recent deletions shown per kind of record. Older ones are still restorable from the record's own page. */
export const DELETED_PER_TYPE = 200;

/** Who may restore each kind; the same permission the restore endpoint asks for. */
const RESTORE_PERMISSION: Record<DeletedRecordType, Permission> = {
  Customer: 'customers.write',
  Vehicle: 'customers.write',
  Job: 'jobs.write',
  JobNote: 'jobs.write',
  JobPhoto: 'jobs.write',
  CatalogItem: 'catalog.manage',
  PriceTier: 'catalog.manage',
  Disclaimer: 'catalog.manage',
  Supplier: 'purchasing.write',
  User: 'users.manage',
  Location: 'locations.manage',
};

type Draft = Omit<DeletedRecordDto, 'deletedBy' | 'deletedAt'> & { deletedAt: Date | null };

const clip = (s: string | null | undefined, n = 80) => (s ? (s.length > n ? `${s.slice(0, n - 1)}…` : s) : null);
const vehicleName = (v: { year: number | null; make: string | null; model: string | null; vin: string | null }) =>
  [v.year, v.make, v.model].filter(Boolean).join(' ') || v.vin || 'Vehicle';

/**
 * Everything soft-deleted that the caller could restore, newest first, in one list. Reads go
 * through the scoped client, so a manager sees their location's jobs and their staff only.
 * Restoring goes through each record's own restore endpoint (`restorePath`).
 */
@Injectable()
export class DeletedRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(q: DeletedRecordsQuery): Promise<DeletedRecordDto[]> {
    const perms = requireAuth().permissions;
    const types = (Object.keys(RESTORE_PERMISSION) as DeletedRecordType[]).filter((t) => perms.has(RESTORE_PERMISSION[t]) && (!q.type || q.type === t));
    const drafts = (await Promise.all(types.map((t) => this.load(t)))).flat();
    const needle = q.q?.toLowerCase();
    const found = drafts
      .filter((d): d is Draft & { deletedAt: Date } => d.deletedAt !== null)
      .filter((d) => !needle || `${d.label} ${d.detail ?? ''}`.toLowerCase().includes(needle))
      .sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
    const by = await this.deletedBy(found.map((d) => d.id));
    return found.map((d) => ({ ...d, deletedAt: d.deletedAt.toISOString(), deletedBy: by.get(d.id) ?? null }));
  }

  private load(type: DeletedRecordType): Promise<Draft[]> {
    const db = this.prisma.db;
    const deleted = { deletedAt: { not: null } };
    const recent = { orderBy: { deletedAt: 'desc' as const }, take: DELETED_PER_TYPE };
    switch (type) {
      case 'Customer':
        return db.customer.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((c) => ({
            type,
            id: c.id,
            label: c.displayName,
            detail: [c.phone, c.email].filter(Boolean).join(' · ') || null,
            deletedAt: c.deletedAt,
            restorePath: `/customers/${c.id}/restore`,
            link: `/customers/${c.id}`,
          })),
        );
      case 'Vehicle':
        return db.vehicle.findMany({ where: deleted, ...recent, include: { customer: { select: { displayName: true, deletedAt: true } } } }).then((rows) =>
          rows.map((v) => ({
            type,
            id: v.id,
            label: vehicleName(v),
            detail: `${v.customer.displayName}${v.customer.deletedAt ? ' (customer deleted)' : ''}`,
            deletedAt: v.deletedAt,
            restorePath: `/customers/${v.customerId}/vehicles/${v.id}/restore`,
            link: `/customers/${v.customerId}`,
          })),
        );
      case 'Job':
        return db.job.findMany({ where: deleted, ...recent, include: { customer: { select: { displayName: true } } } }).then((rows) =>
          rows.map((j) => ({
            type,
            id: j.id,
            label: `Job #${j.number}`,
            detail: `${j.customer.displayName} · ${JOB_STATUS_LABELS[j.status]}`,
            deletedAt: j.deletedAt,
            restorePath: `/jobs/${j.id}/restore`,
            link: `/jobs/${j.id}`,
          })),
        );
      case 'JobNote':
        return db.jobNote.findMany({ where: deleted, ...recent, include: { job: { select: { number: true } } } }).then((rows) =>
          rows.map((n) => ({
            type,
            id: n.id,
            label: `Note on job #${n.job.number}`,
            detail: clip(n.body),
            deletedAt: n.deletedAt,
            restorePath: `/jobs/${n.jobId}/notes/${n.id}/restore`,
            link: `/jobs/${n.jobId}`,
          })),
        );
      case 'JobPhoto':
        return db.jobPhoto.findMany({ where: deleted, ...recent, include: { job: { select: { number: true } } } }).then((rows) =>
          rows.map((p) => ({
            type,
            id: p.id,
            label: `Photo on job #${p.job.number}`,
            detail: clip(p.caption) ?? p.fileName,
            deletedAt: p.deletedAt,
            restorePath: `/jobs/${p.jobId}/photos/${p.id}/restore`,
            link: `/jobs/${p.jobId}`,
          })),
        );
      case 'CatalogItem':
        return db.catalogItem.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((i) => ({
            type,
            id: i.id,
            label: `${i.code} ${i.name}`,
            detail: i.kind === 'PART' ? 'Part' : 'Service',
            deletedAt: i.deletedAt,
            restorePath: `/catalog/items/${i.id}/restore`,
            link: '/price-list',
          })),
        );
      case 'PriceTier':
        return db.priceTier.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((t) => ({ type, id: t.id, label: t.name, detail: 'Price level', deletedAt: t.deletedAt, restorePath: `/catalog/price-tiers/${t.id}/restore`, link: '/price-list' })),
        );
      case 'Disclaimer':
        return db.disclaimer.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((d) => ({ type, id: d.id, label: d.name, detail: clip(d.body), deletedAt: d.deletedAt, restorePath: `/catalog/disclaimers/${d.id}/restore`, link: '/price-list' })),
        );
      case 'Supplier':
        return db.supplier.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((s) => ({
            type,
            id: s.id,
            label: s.name,
            detail: [s.contactName, s.phone].filter(Boolean).join(' · ') || null,
            deletedAt: s.deletedAt,
            restorePath: `/suppliers/${s.id}/restore`,
            link: '/ordering/suppliers',
          })),
        );
      case 'User':
        return db.user.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((u) => ({
            type,
            id: u.id,
            label: u.name,
            detail: `${u.email} · ${ROLE_LABELS[u.role]}`,
            deletedAt: u.deletedAt,
            restorePath: `/users/${u.id}/restore`,
            link: '/settings/users',
          })),
        );
      case 'Location':
        return db.location.findMany({ where: deleted, ...recent }).then((rows) =>
          rows.map((l) => ({ type, id: l.id, label: l.name, detail: l.code, deletedAt: l.deletedAt, restorePath: `/locations/${l.id}/restore`, link: '/settings/locations' })),
        );
    }
  }

  /** Who deleted each record: the latest delete entry in the log the caller can see. */
  private async deletedBy(ids: string[]): Promise<Map<string, string>> {
    if (!ids.length) return new Map();
    const entries = await this.prisma.db.auditLog.findMany({
      where: { action: 'delete', entityId: { in: ids } },
      orderBy: { id: 'desc' },
      select: { entityId: true, userId: true, actingUserId: true },
    });
    const latest = new Map<string, string>();
    for (const e of entries) {
      const who = e.actingUserId ?? e.userId;
      if (who && !latest.has(e.entityId)) latest.set(e.entityId, who);
    }
    // System client: display names only, of people in log entries the caller can already see.
    const users = await this.prisma.system.user.findMany({ where: { id: { in: [...new Set(latest.values())] } }, select: { id: true, name: true } });
    const names = new Map(users.map((u) => [u.id, u.name]));
    const result = new Map<string, string>();
    for (const [id, user] of latest) {
      const name = names.get(user);
      if (name) result.set(id, name);
    }
    return result;
  }
}
