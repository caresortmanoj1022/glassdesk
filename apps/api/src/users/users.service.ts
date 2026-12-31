import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  MANAGER_MANAGEABLE_ROLES,
  PIN_ROLES,
  type ListUsersQuery,
  type Role,
  type UserCreateInput,
  type UserDto,
  type UserUpdateInput,
} from '@glassdesk/shared';
import { Prisma, type User } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { hashSecret } from '../auth/password';
import { SessionService } from '../auth/session.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import type { Tx } from '../prisma/types';

type UserWithLocations = User & { locations: { locationId: string }[] };

export function toUserDto(u: UserWithLocations): UserDto {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    isActive: u.isActive,
    hasPin: !!u.pinHash,
    lockedUntil: u.lockedUntil && u.lockedUntil > new Date() ? u.lockedUntil.toISOString() : null,
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    locationIds: u.locations.map((l) => l.locationId),
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
    deletedAt: u.deletedAt?.toISOString() ?? null,
  };
}

const withLocations = { locations: { select: { locationId: true } } } as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sessions: SessionService,
  ) {}

  /** Owners manage everyone; managers only technicians and shared devices. */
  private assertCanManage(role: Role): void {
    const actor = requireAuth();
    if (actor.effectiveRole === 'OWNER') return;
    if (!MANAGER_MANAGEABLE_ROLES.includes(role)) {
      throw new ForbiddenException('You can only manage technicians and shared devices');
    }
  }

  private async findOrThrow(tx: Tx, id: string, deleted = false): Promise<UserWithLocations> {
    const u = await tx.user.findFirst({
      where: { id, deletedAt: deleted ? { not: null } : null },
      include: withLocations,
    });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  private async assertLocations(tx: Tx, ids: string[]): Promise<void> {
    const unique = [...new Set(ids)];
    const found = await tx.location.count({ where: { id: { in: unique }, deletedAt: null } });
    if (found !== unique.length) throw new BadRequestException('One or more locations are not available');
  }

  private async assertNotLastOwner(tx: Tx, target: User): Promise<void> {
    if (target.role !== 'OWNER') return;
    const others = await tx.user.count({
      where: { role: 'OWNER', isActive: true, deletedAt: null, id: { not: target.id } },
    });
    if (others === 0) throw new BadRequestException('There must always be at least one active owner');
  }

  private async assertEmailFree(tx: Tx, email: string, exceptId?: string): Promise<void> {
    // System client: emails are unique across all users, including ones the caller cannot see.
    const taken = await this.prisma.system.user.count({
      where: { email, ...(exceptId ? { id: { not: exceptId } } : {}) },
    });
    void tx;
    if (taken) throw new ConflictException('A user with this email already exists');
  }

  async list(q: ListUsersQuery): Promise<UserDto[]> {
    const rows = await this.prisma.db.user.findMany({
      where: {
        ...(q.includeDeleted ? {} : { deletedAt: null }),
        role: q.role,
        ...(q.locationId ? { locations: { some: { locationId: q.locationId } } } : {}),
      },
      include: withLocations,
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
    });
    return rows.map(toUserDto);
  }

  async get(id: string): Promise<UserDto> {
    return toUserDto(await this.findOrThrow(this.prisma.db, id));
  }

  async create(input: UserCreateInput): Promise<UserDto> {
    this.assertCanManage(input.role);
    const locationIds = input.role === 'OWNER' ? [] : [...new Set(input.locationIds)];
    if (input.role !== 'OWNER' && locationIds.length === 0) {
      throw new BadRequestException('Choose at least one location');
    }
    if (input.role === 'SHARED_DEVICE' && locationIds.length !== 1) {
      throw new BadRequestException('A shared device belongs to exactly one location');
    }
    if (input.pin && !PIN_ROLES.includes(input.role)) {
      throw new BadRequestException('Only technicians and managers can have a PIN');
    }
    const [passwordHash, pinHash] = await Promise.all([
      hashSecret(input.password),
      input.pin ? hashSecret(input.pin) : Promise.resolve(null),
    ]);
    return this.prisma.db.$transaction(async (tx) => {
      await this.assertEmailFree(tx, input.email);
      await this.assertLocations(tx, locationIds);
      const user = await tx.user.create({
        data: {
          email: input.email,
          name: input.name,
          role: input.role,
          passwordHash,
          pinHash,
          locations: { create: locationIds.map((locationId) => ({ locationId })) },
        },
        include: withLocations,
      });
      await this.audit.record(tx, { entityType: 'User', entityId: user.id, action: 'create', after: user });
      return toUserDto(user);
    });
  }

  async update(id: string, input: UserUpdateInput): Promise<UserDto> {
    const actor = requireAuth();
    const result = await this.prisma.db.$transaction(async (tx) => {
      const before = await this.findOrThrow(tx, id);
      this.assertCanManage(before.role);
      if (input.role) this.assertCanManage(input.role);
      const isSelf = id === actor.userId || id === actor.actingUserId;
      if (isSelf && ((input.role && input.role !== before.role) || input.isActive === false)) {
        throw new BadRequestException('You cannot change your own role or deactivate yourself');
      }
      if ((input.role && input.role !== 'OWNER') || input.isActive === false) {
        await this.assertNotLastOwner(tx, before);
      }
      if (input.email && input.email !== before.email) await this.assertEmailFree(tx, input.email, id);
      const newRole = input.role ?? before.role;
      if (newRole === 'SHARED_DEVICE' && (await this.membershipCount(tx, id)) !== 1) {
        throw new BadRequestException('A shared device belongs to exactly one location');
      }
      const user = await tx.user.update({
        where: { id },
        data: { ...input, ...(PIN_ROLES.includes(newRole) ? {} : { pinHash: null }) },
        include: withLocations,
      });
      await this.audit.record(tx, { entityType: 'User', entityId: id, action: 'update', before, after: user });
      return { user, revoke: input.isActive === false || newRole !== before.role };
    });
    if (result.revoke) await this.sessions.revokeAllForUser(id);
    return toUserDto(result.user);
  }

  /**
   * Every location membership of a user as this transaction has them, including ones at
   * locations the caller cannot see. Raw SQL on the transaction on purpose: the scoped client
   * hides other locations, and `prisma.system` runs outside the transaction and would miss the
   * memberships just added or removed in it.
   */
  private async membershipCount(tx: Tx, userId: string): Promise<number> {
    const raw = tx as unknown as { $queryRaw: <T>(q: Prisma.Sql) => Promise<T> };
    const [row] = await raw.$queryRaw<{ n: number }[]>(Prisma.sql`SELECT count(*)::int AS n FROM user_locations WHERE user_id = ${userId}::uuid`);
    return row?.n ?? 0;
  }

  /** Replaces memberships the caller can see; memberships at other locations are left alone. */
  async setLocations(id: string, locationIds: string[]): Promise<UserDto> {
    const ids = [...new Set(locationIds)];
    return this.prisma.db.$transaction(async (tx) => {
      const before = await this.findOrThrow(tx, id);
      this.assertCanManage(before.role);
      if (before.role === 'OWNER') throw new BadRequestException('Owners always have every location');
      await this.assertLocations(tx, ids);
      await tx.userLocation.deleteMany({ where: { userId: id, locationId: { notIn: ids } } });
      const existing = new Set(before.locations.map((l) => l.locationId));
      const toAdd = ids.filter((l) => !existing.has(l));
      if (toAdd.length) {
        await tx.userLocation.createMany({ data: toAdd.map((locationId) => ({ userId: id, locationId })) });
      }
      if (before.role === 'SHARED_DEVICE' && (await this.membershipCount(tx, id)) !== 1) {
        throw new BadRequestException('A shared device belongs to exactly one location');
      }
      const user = await this.findOrThrow(tx, id);
      await this.audit.record(tx, {
        entityType: 'User',
        entityId: id,
        action: 'set_locations',
        before: { locationIds: before.locations.map((l) => l.locationId) },
        after: { locationIds: user.locations.map((l) => l.locationId) },
      });
      return toUserDto(user);
    });
  }

  async resetPassword(id: string, newPassword: string): Promise<void> {
    const passwordHash = await hashSecret(newPassword);
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.findOrThrow(tx, id);
      this.assertCanManage(before.role);
      await tx.user.update({
        where: { id },
        data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
      });
      await this.audit.record(tx, { entityType: 'User', entityId: id, action: 'reset_password' });
    });
    await this.sessions.revokeAllForUser(id);
  }

  async setPin(id: string, pin: string | null): Promise<void> {
    const pinHash = pin ? await hashSecret(pin) : null;
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.findOrThrow(tx, id);
      this.assertCanManage(before.role);
      if (pin && !PIN_ROLES.includes(before.role)) {
        throw new BadRequestException('Only technicians and managers can have a PIN');
      }
      await tx.user.update({ where: { id }, data: { pinHash, failedPinCount: 0, pinLockedUntil: null } });
      await this.audit.record(tx, { entityType: 'User', entityId: id, action: pin ? 'set_pin' : 'clear_pin' });
    });
  }

  async remove(id: string): Promise<void> {
    const actor = requireAuth();
    if (id === actor.userId || id === actor.actingUserId) {
      throw new BadRequestException('You cannot delete yourself');
    }
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.findOrThrow(tx, id);
      this.assertCanManage(before.role);
      await this.assertNotLastOwner(tx, before);
      const user = await tx.user.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'User', entityId: id, action: 'delete', before, after: user });
    });
    await this.sessions.revokeAllForUser(id);
  }

  async restore(id: string): Promise<UserDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await this.findOrThrow(tx, id, true);
      this.assertCanManage(before.role);
      const user = await tx.user.update({ where: { id }, data: { deletedAt: null }, include: withLocations });
      await this.audit.record(tx, { entityType: 'User', entityId: id, action: 'restore', before, after: user });
      return toUserDto(user);
    });
  }
}
