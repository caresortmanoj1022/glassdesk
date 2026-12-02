import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { can, DEVICE_IDLE_LOCK_MINUTES, ROLE_PERMISSIONS } from '@glassdesk/shared';
import { env } from '../config/env';
import type { AuthContext, LocationIds } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';

const MINUTE = 60_000;
const TOUCH_EVERY_MS = MINUTE;

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

const membershipInclude = {
  locations: { where: { location: { deletedAt: null } }, select: { locationId: true } },
} satisfies Prisma.UserInclude;

/**
 * Sessions live in the DB; the cookie holds a random token and the DB its sha256.
 * All queries here use the system client: this is where the request context is built.
 */
@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  ttlMs(): number {
    return env().SESSION_TTL_HOURS * 60 * MINUTE;
  }

  async create(input: {
    userId: string;
    activeLocationId: string | null;
    ip?: string;
    userAgent?: string;
  }): Promise<{ token: string; sessionId: string; expiresAt: Date }> {
    const token = randomBytes(32).toString('base64url');
    const id = hashToken(token);
    const expiresAt = new Date(Date.now() + this.ttlMs());
    await this.prisma.system.session.create({
      data: {
        id,
        userId: input.userId,
        activeLocationId: input.activeLocationId,
        ipAddress: input.ip ?? null,
        userAgent: input.userAgent ?? null,
        expiresAt,
      },
    });
    return { token, sessionId: id, expiresAt };
  }

  async revoke(sessionId: string): Promise<void> {
    await this.prisma.system.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string, exceptSessionId?: string): Promise<void> {
    await this.prisma.system.session.updateMany({
      where: { userId, revokedAt: null, ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}) },
      data: { revokedAt: new Date() },
    });
    // A technician whose access changed must not stay unlocked on a shared device.
    await this.prisma.system.session.updateMany({
      where: { actingUserId: userId, revokedAt: null },
      data: { actingUserId: null },
    });
  }

  /** Returns the auth context for a cookie token, or null if the session is not valid. */
  async resolve(token: string): Promise<AuthContext | null> {
    const id = hashToken(token);
    const s = await this.prisma.system.session.findUnique({
      where: { id },
      include: { user: { include: membershipInclude }, actingUser: { include: membershipInclude } },
    });
    const now = Date.now();
    if (!s || s.revokedAt || s.expiresAt.getTime() <= now) return null;
    if (!s.user.isActive || s.user.deletedAt) return null;

    const updates: Prisma.SessionUncheckedUpdateInput = {};
    const role = s.user.role;
    const canSeeAll = can(role, 'locations.all');
    let permitted: LocationIds = canSeeAll ? 'ALL' : s.user.locations.map((l) => l.locationId);
    let effectiveRole = role;
    let actingUserId: string | null = null;

    const acting = s.actingUser;
    if (acting && role === 'SHARED_DEVICE') {
      const idle = now - s.lastSeenAt.getTime() > DEVICE_IDLE_LOCK_MINUTES * MINUTE;
      const actingIds = new Set(acting.locations.map((l) => l.locationId));
      const shared = (permitted as string[]).filter((lid) => actingIds.has(lid));
      if (!idle && acting.isActive && !acting.deletedAt && shared.length > 0) {
        actingUserId = acting.id;
        effectiveRole = acting.role;
        permitted = shared;
      }
    }
    if (s.actingUserId && !actingUserId) updates.actingUserId = null;

    let active = s.activeLocationId;
    if (permitted === 'ALL') {
      if (active) {
        const exists = await this.prisma.system.location.count({ where: { id: active, deletedAt: null } });
        if (!exists) active = null;
      }
    } else if (!active || !permitted.includes(active)) {
      active = permitted[0] ?? null;
    }
    if (active !== s.activeLocationId) updates.activeLocationId = active;

    if (now - s.lastSeenAt.getTime() > TOUCH_EVERY_MS || Object.keys(updates).length > 0) {
      updates.lastSeenAt = new Date(now);
      updates.expiresAt = new Date(now + this.ttlMs());
      await this.prisma.system.session.update({ where: { id }, data: updates });
    }

    return {
      sessionId: id,
      userId: s.userId,
      actingUserId,
      role,
      effectiveRole,
      permissions: ROLE_PERMISSIONS[effectiveRole],
      permittedLocationIds: permitted,
      activeLocationId: active,
      scopeLocationIds: active ? [active] : permitted,
    };
  }
}
