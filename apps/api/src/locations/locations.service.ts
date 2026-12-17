import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { LocationCreateInput, LocationDto, LocationUpdateInput } from '@glassdesk/shared';
import type { Location } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

export function toLocationDto(l: Location): LocationDto {
  return {
    ...l,
    createdAt: l.createdAt.toISOString(),
    updatedAt: l.updatedAt.toISOString(),
    deletedAt: l.deletedAt?.toISOString() ?? null,
  };
}

/** "HH:MM" strings compare correctly as text. */
function assertHours(opensAt: string, closesAt: string) {
  if (closesAt <= opensAt) throw new BadRequestException('Closing time must be after opening time');
}

@Injectable()
export class LocationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(includeDeleted: boolean): Promise<LocationDto[]> {
    const rows = await this.prisma.db.location.findMany({
      where: includeDeleted ? {} : { deletedAt: null },
      orderBy: { name: 'asc' },
    });
    return rows.map(toLocationDto);
  }

  async get(id: string, includeDeleted = false): Promise<Location> {
    const row = await this.prisma.db.location.findFirst({
      where: { id, ...(includeDeleted ? {} : { deletedAt: null }) },
    });
    if (!row) throw new NotFoundException('Location not found');
    return row;
  }

  async create(input: LocationCreateInput): Promise<LocationDto> {
    return this.prisma.db.$transaction(async (tx) => {
      await this.assertTaxRate(tx, input.defaultTaxRateId);
      assertHours(input.opensAt, input.closesAt);
      const row = await tx.location.create({ data: input });
      await this.audit.record(tx, { entityType: 'Location', entityId: row.id, action: 'create', after: row, locationId: row.id });
      return toLocationDto(row);
    });
  }

  async update(id: string, input: LocationUpdateInput): Promise<LocationDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.location.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Location not found');
      if (input.defaultTaxRateId) await this.assertTaxRate(tx, input.defaultTaxRateId);
      assertHours(input.opensAt ?? before.opensAt, input.closesAt ?? before.closesAt);
      const row = await tx.location.update({ where: { id }, data: input });
      await this.audit.record(tx, { entityType: 'Location', entityId: id, action: 'update', before, after: row, locationId: id });
      return toLocationDto(row);
    });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.location.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Location not found');
      const remaining = await tx.location.count({ where: { deletedAt: null, id: { not: id } } });
      if (remaining === 0) throw new BadRequestException('You cannot delete the last location');
      const row = await tx.location.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'Location', entityId: id, action: 'delete', before, after: row, locationId: id });
    });
  }

  async restore(id: string): Promise<LocationDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.location.findFirst({ where: { id, deletedAt: { not: null } } });
      if (!before) throw new NotFoundException('Deleted location not found');
      const row = await tx.location.update({ where: { id }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'Location', entityId: id, action: 'restore', before, after: row, locationId: id });
      return toLocationDto(row);
    });
  }

  private async assertTaxRate(tx: { taxRate: { count: (a: { where: object }) => Promise<number> } }, id: string) {
    if (!(await tx.taxRate.count({ where: { id, isActive: true } }))) {
      throw new BadRequestException('Unknown tax rate');
    }
  }
}
