import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { currentContext } from '../context/request-context';
import type { Tx } from '../prisma/types';

const REDACTED_KEYS = new Set(['passwordHash', 'pinHash', 'password', 'pin', 'newPassword', 'currentPassword', 'accessToken', 'refreshToken', 'quickbooksClientSecret', 'clientSecret']);

export interface AuditEntry {
  entityType: string;
  entityId: string;
  action: string;
  before?: unknown;
  after?: unknown;
  /** Defaults to the request's active location. */
  locationId?: string | null;
  /** Override for events without an authenticated context (e.g. login). */
  userId?: string | null;
  actingUserId?: string | null;
}

/** JSON-safe copy with secrets removed. */
export function sanitize(value: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull {
  if (value === undefined || value === null) return Prisma.DbNull;
  const json = JSON.stringify(value, (key, v: unknown) => {
    if (REDACTED_KEYS.has(key)) return v == null ? v : '[redacted]';
    if (typeof v === 'bigint') return v.toString();
    return v;
  });
  return JSON.parse(json) as Prisma.InputJsonValue;
}

@Injectable()
export class AuditService {
  /** Call inside the same transaction as the change it records. */
  async record(tx: Tx, entry: AuditEntry): Promise<void> {
    const ctx = currentContext();
    const auth = ctx?.auth;
    await tx.auditLog.create({
      data: {
        entityType: entry.entityType,
        entityId: entry.entityId,
        action: entry.action,
        before: sanitize(entry.before),
        after: sanitize(entry.after),
        locationId: entry.locationId !== undefined ? entry.locationId : (auth?.activeLocationId ?? null),
        userId: entry.userId !== undefined ? entry.userId : (auth?.userId ?? null),
        actingUserId: entry.actingUserId !== undefined ? entry.actingUserId : (auth?.actingUserId ?? null),
        ipAddress: ctx?.ip ?? null,
        requestId: ctx?.requestId ?? null,
      },
    });
  }

  /**
   * Many entries in one insert, for bulk work such as the import from the old system.
   * Same rules as `record`: call it inside the transaction that makes the changes.
   */
  async recordMany(tx: Tx, entries: AuditEntry[]): Promise<void> {
    if (!entries.length) return;
    const ctx = currentContext();
    const auth = ctx?.auth;
    await tx.auditLog.createMany({
      data: entries.map((entry) => ({
        entityType: entry.entityType,
        entityId: entry.entityId,
        action: entry.action,
        before: sanitize(entry.before),
        after: sanitize(entry.after),
        locationId: entry.locationId !== undefined ? entry.locationId : (auth?.activeLocationId ?? null),
        userId: entry.userId !== undefined ? entry.userId : (auth?.userId ?? null),
        actingUserId: entry.actingUserId !== undefined ? entry.actingUserId : (auth?.actingUserId ?? null),
        ipAddress: ctx?.ip ?? null,
        requestId: ctx?.requestId ?? null,
      })),
    });
  }
}
