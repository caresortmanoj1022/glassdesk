import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  can,
  LOGIN_LOCK_MINUTES,
  LOGIN_MAX_FAILURES,
  PIN_LOCK_MINUTES,
  PIN_MAX_FAILURES,
  PIN_ROLES,
  type ChangePasswordInput,
  type DeviceUnlockInput,
  type DeviceUserOption,
  type LoginInput,
  type MeResponse,
  type SessionUser,
} from '@glassdesk/shared';
import type { User } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { currentContext, requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { burnVerifyTime, hashSecret, verifySecret } from './password';
import { SessionService } from './session.service';

const MINUTE = 60_000;
const BAD_LOGIN = 'Email or password is incorrect';

function toSessionUser(u: Pick<User, 'id' | 'name' | 'email' | 'role'>): SessionUser {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

/**
 * Auth runs before (or while building) the request context, so it uses the
 * system client. Audit entries still go through AuditService.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
    private readonly audit: AuditService,
  ) {}

  async login(input: LoginInput): Promise<{ token: string; expiresAt: Date }> {
    const db = this.prisma.system;
    const ctx = currentContext();
    const user = await db.user.findFirst({
      where: { email: input.email, deletedAt: null },
      include: { locations: { where: { location: { deletedAt: null } }, select: { locationId: true } } },
    });
    if (!user) {
      await burnVerifyTime(input.password);
      throw new UnauthorizedException(BAD_LOGIN);
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new HttpException(
        { message: `Too many failed attempts. Try again after ${LOGIN_LOCK_MINUTES} minutes.`, code: 'ACCOUNT_LOCKED' },
        HttpStatus.LOCKED,
      );
    }
    const ok = await verifySecret(user.passwordHash, input.password);
    if (!ok || !user.isActive) {
      if (!ok) {
        await db.$transaction(async (tx) => {
          // Counted in the database, so guesses sent all at once still add up to the lock.
          const { failedLoginCount } = await tx.user.update({
            where: { id: user.id },
            data: { failedLoginCount: { increment: 1 } },
            select: { failedLoginCount: true },
          });
          const lock = failedLoginCount >= LOGIN_MAX_FAILURES;
          if (lock) {
            await tx.user.update({
              where: { id: user.id },
              data: { failedLoginCount: 0, lockedUntil: new Date(Date.now() + LOGIN_LOCK_MINUTES * MINUTE) },
            });
          }
          await this.audit.record(tx, {
            entityType: 'User',
            entityId: user.id,
            action: lock ? 'login_locked' : 'login_failed',
            userId: user.id,
            actingUserId: null,
            locationId: null,
          });
        });
      }
      throw new UnauthorizedException(BAD_LOGIN);
    }

    const defaultLocation = can(user.role, 'locations.all') ? null : (user.locations[0]?.locationId ?? null);
    const session = await this.sessions.create({
      userId: user.id,
      activeLocationId: defaultLocation,
      ip: ctx?.ip,
      userAgent: ctx?.userAgent,
    });
    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
      });
      await this.audit.record(tx, {
        entityType: 'User',
        entityId: user.id,
        action: 'login',
        userId: user.id,
        actingUserId: null,
        locationId: null,
      });
    });
    return { token: session.token, expiresAt: session.expiresAt };
  }

  async logout(): Promise<void> {
    const auth = requireAuth();
    await this.sessions.revoke(auth.sessionId);
    await this.audit.record(this.prisma.system, {
      entityType: 'User',
      entityId: auth.userId,
      action: 'logout',
      locationId: null,
    });
  }

  async me(): Promise<MeResponse> {
    const auth = requireAuth();
    const db = this.prisma.system;
    const [user, acting, locations] = await Promise.all([
      db.user.findUniqueOrThrow({ where: { id: auth.userId } }),
      auth.actingUserId ? db.user.findUnique({ where: { id: auth.actingUserId } }) : null,
      db.location.findMany({
        where: {
          deletedAt: null,
          ...(auth.permittedLocationIds === 'ALL' ? {} : { id: { in: [...auth.permittedLocationIds] } }),
        },
        orderBy: { name: 'asc' },
        select: { id: true, code: true, name: true, timezone: true, opensAt: true, closesAt: true, openDays: true },
      }),
    ]);
    return {
      user: toSessionUser(user),
      actingUser: acting ? toSessionUser(acting) : null,
      effectiveRole: auth.effectiveRole,
      permissions: [...auth.permissions],
      locations,
      activeLocationId: auth.activeLocationId,
      canSeeAllLocations: auth.permittedLocationIds === 'ALL',
    };
  }

  async setActiveLocation(locationId: string | null): Promise<void> {
    const auth = requireAuth();
    if (locationId === null) {
      if (auth.permittedLocationIds !== 'ALL') throw new ForbiddenException('Choose one of your locations');
    } else {
      const allowed =
        auth.permittedLocationIds === 'ALL' || auth.permittedLocationIds.includes(locationId);
      const exists = allowed && (await this.prisma.system.location.count({ where: { id: locationId, deletedAt: null } }));
      if (!exists) throw new ForbiddenException('You do not have access to this location');
    }
    await this.prisma.system.$transaction(async (tx) => {
      await tx.session.update({ where: { id: auth.sessionId }, data: { activeLocationId: locationId } });
      await this.audit.record(tx, {
        entityType: 'Session',
        entityId: auth.userId,
        action: 'switch_location',
        before: { activeLocationId: auth.activeLocationId },
        after: { activeLocationId: locationId },
        locationId,
      });
    });
  }

  async changePassword(input: ChangePasswordInput): Promise<void> {
    const auth = requireAuth();
    if (auth.role === 'SHARED_DEVICE') {
      throw new ForbiddenException('Shared device passwords are changed by the owner');
    }
    const user = await this.prisma.system.user.findUniqueOrThrow({ where: { id: auth.userId } });
    if (!(await verifySecret(user.passwordHash, input.currentPassword))) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    const passwordHash = await hashSecret(input.newPassword);
    await this.prisma.system.$transaction(async (tx) => {
      await tx.user.update({ where: { id: user.id }, data: { passwordHash } });
      await this.audit.record(tx, {
        entityType: 'User',
        entityId: user.id,
        action: 'change_password',
        locationId: null,
      });
    });
    await this.sessions.revokeAllForUser(user.id, auth.sessionId);
  }

  // ───────── shared device

  private async deviceLocationIds(): Promise<string[]> {
    const auth = requireAuth();
    const rows = await this.prisma.system.userLocation.findMany({
      where: { userId: auth.userId, location: { deletedAt: null } },
      select: { locationId: true },
    });
    return rows.map((r) => r.locationId);
  }

  private async pinUsers(locationIds: string[]) {
    return this.prisma.system.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        pinHash: { not: null },
        role: { in: [...PIN_ROLES] },
        locations: { some: { locationId: { in: locationIds } } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async deviceUsers(): Promise<DeviceUserOption[]> {
    const users = await this.pinUsers(await this.deviceLocationIds());
    return users.map((u) => ({ id: u.id, name: u.name, role: u.role }));
  }

  async deviceUnlock(input: DeviceUnlockInput): Promise<void> {
    const auth = requireAuth();
    const users = await this.pinUsers(await this.deviceLocationIds());
    const target = users.find((u) => u.id === input.userId);
    if (!target || !target.pinHash) throw new NotFoundException('Choose a person from the list');
    if (target.pinLockedUntil && target.pinLockedUntil > new Date()) {
      throw new HttpException(
        { message: `Too many wrong PINs. Try again after ${PIN_LOCK_MINUTES} minutes.`, code: 'PIN_LOCKED' },
        HttpStatus.LOCKED,
      );
    }
    const ok = await verifySecret(target.pinHash, input.pin);
    const db = this.prisma.system;
    if (!ok) {
      await db.$transaction(async (tx) => {
        // Counted in the database, so PINs tried all at once still add up to the lock.
        const { failedPinCount } = await tx.user.update({
          where: { id: target.id },
          data: { failedPinCount: { increment: 1 } },
          select: { failedPinCount: true },
        });
        const lock = failedPinCount >= PIN_MAX_FAILURES;
        if (lock) {
          await tx.user.update({
            where: { id: target.id },
            data: { failedPinCount: 0, pinLockedUntil: new Date(Date.now() + PIN_LOCK_MINUTES * MINUTE) },
          });
        }
        await this.audit.record(tx, {
          entityType: 'User',
          entityId: target.id,
          action: lock ? 'pin_locked' : 'pin_failed',
        });
      });
      throw new UnauthorizedException('Wrong PIN');
    }
    await db.$transaction(async (tx) => {
      await tx.user.update({ where: { id: target.id }, data: { failedPinCount: 0, pinLockedUntil: null } });
      await tx.session.update({
        where: { id: auth.sessionId },
        data: { actingUserId: target.id, lastSeenAt: new Date() },
      });
      await this.audit.record(tx, {
        entityType: 'User',
        entityId: target.id,
        action: 'device_unlock',
        actingUserId: target.id,
      });
    });
  }

  async deviceLock(): Promise<void> {
    const auth = requireAuth();
    await this.prisma.system.$transaction(async (tx) => {
      await tx.session.update({ where: { id: auth.sessionId }, data: { actingUserId: null } });
      if (auth.actingUserId) {
        await this.audit.record(tx, { entityType: 'User', entityId: auth.actingUserId, action: 'device_lock' });
      }
    });
  }
}
