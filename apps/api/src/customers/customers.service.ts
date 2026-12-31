import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  CUSTOMER_PAGE_SIZE,
  customerDisplayName,
  vehicleLabel,
  type CustomerCreateInput,
  type CustomerDto,
  type CustomerHistoryDto,
  type CustomerListQuery,
  type CustomerSummaryDto,
  type CustomerUpdateInput,
  type Paginated,
  type PriceTierOption,
  type VehicleDto,
  type VehicleInput,
} from '@glassdesk/shared';
import type { Prisma, Vehicle } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import type { Tx } from '../prisma/types';

const HISTORY_LIMIT = 50;

const summaryInclude = {
  _count: { select: { vehicles: { where: { deletedAt: null } } } },
} satisfies Prisma.CustomerInclude;
const detailInclude = {
  ...summaryInclude,
  priceTier: { select: { id: true, code: true, name: true, isDefault: true } },
  vehicles: { where: { deletedAt: null }, orderBy: [{ year: 'desc' }, { make: 'asc' }] },
} satisfies Prisma.CustomerInclude;

type SummaryRow = Prisma.CustomerGetPayload<{ include: typeof summaryInclude }>;
type DetailRow = Prisma.CustomerGetPayload<{ include: typeof detailInclude }>;

function toVehicleDto(v: Vehicle): VehicleDto {
  return {
    id: v.id,
    customerId: v.customerId,
    year: v.year,
    make: v.make,
    model: v.model,
    trim: v.trim,
    vin: v.vin,
    licensePlate: v.licensePlate,
    colour: v.colour,
    notes: v.notes,
    deletedAt: v.deletedAt?.toISOString() ?? null,
  };
}

function toSummary(c: SummaryRow): CustomerSummaryDto {
  return {
    id: c.id,
    type: c.type,
    displayName: c.displayName,
    companyName: c.companyName,
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    phone: c.phone,
    city: c.city,
    vehicleCount: c._count.vehicles,
    deletedAt: c.deletedAt?.toISOString() ?? null,
  };
}

function toDetail(c: DetailRow): CustomerDto {
  return {
    ...toSummary(c),
    altPhone: c.altPhone,
    addressLine1: c.addressLine1,
    addressLine2: c.addressLine2,
    province: c.province,
    postalCode: c.postalCode,
    gstNumber: c.gstNumber,
    taxExempt: c.taxExempt,
    taxExemptReason: c.taxExemptReason,
    priceTierId: c.priceTierId,
    priceTier: c.priceTier,
    paymentTermsDays: c.paymentTermsDays,
    poRequired: c.poRequired,
    notes: c.notes,
    legacyRef: c.legacyRef,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    vehicles: c.vehicles.map(toVehicleDto),
  };
}

/**
 * Customers and vehicles are shared by every location (a fleet may use both shops).
 * Their jobs and invoices are location-scoped, so history goes through the scoped client.
 */
/**
 * The ways a typed search finds a customer: names, email, phone, or a vehicle's VIN or plate.
 * Used by the customer list and the search box in the header.
 */
export async function customerMatches(prisma: PrismaService, q: string): Promise<Prisma.CustomerWhereInput[]> {
  const contains = { contains: q, mode: 'insensitive' } as const;
  // "780 555" and "(780) 555-0101" should both find the same phone number.
  const digits = q.replace(/\D/g, '');
  const phoneIds = digits.length >= 3 && /^[\d\s().+-]+$/.test(q) ? await idsByPhoneDigits(prisma, digits) : [];
  return [
    { displayName: contains },
    { companyName: contains },
    { firstName: contains },
    { lastName: contains },
    { email: contains },
    { phone: contains },
    { altPhone: contains },
    { id: { in: phoneIds } },
    { vehicles: { some: { deletedAt: null, OR: [{ vin: contains }, { licensePlate: contains }] } } },
  ];
}

/** Customers are global, so this raw query needs no location filter. */
async function idsByPhoneDigits(prisma: PrismaService, digits: string): Promise<string[]> {
  const rows = await prisma.db.$queryRaw<{ id: string }[]>`
    SELECT id FROM customers
    WHERE regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') LIKE ${`%${digits}%`}
       OR regexp_replace(coalesce(alt_phone, ''), '[^0-9]', '', 'g') LIKE ${`%${digits}%`}
    LIMIT 500`;
  return rows.map((r) => r.id);
}

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(query: CustomerListQuery): Promise<Paginated<CustomerSummaryDto>> {
    const where: Prisma.CustomerWhereInput = {
      ...(query.includeDeleted ? {} : { deletedAt: null }),
      ...(query.type ? { type: query.type } : {}),
    };
    if (query.q) where.OR = await customerMatches(this.prisma, query.q);
    const rows = await this.prisma.db.customer.findMany({
      where,
      include: summaryInclude,
      orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
      skip: query.cursor,
      take: CUSTOMER_PAGE_SIZE + 1,
    });
    const more = rows.length > CUSTOMER_PAGE_SIZE;
    return {
      items: rows.slice(0, CUSTOMER_PAGE_SIZE).map(toSummary),
      nextCursor: more ? String(query.cursor + CUSTOMER_PAGE_SIZE) : null,
    };
  }

  async get(id: string): Promise<CustomerDto> {
    const row = await this.prisma.db.customer.findFirst({ where: { id }, include: detailInclude });
    if (!row) throw new NotFoundException('Customer not found');
    return toDetail(row);
  }

  async history(id: string): Promise<CustomerHistoryDto> {
    const db = this.prisma.db;
    if (!(await db.customer.count({ where: { id } }))) throw new NotFoundException('Customer not found');
    const open = { customerId: id, status: { not: 'VOID' } } satisfies Prisma.InvoiceWhereInput;
    // Technicians see a customer's jobs but not their invoices or what they owe.
    const money = requireAuth().permissions.has('invoices.read');
    const [jobs, jobCount, invoices, totals] = await Promise.all([
      db.job.findMany({
        where: { customerId: id, deletedAt: null },
        orderBy: { number: 'desc' },
        take: HISTORY_LIMIT,
        include: {
          location: { select: { name: true } },
          vehicle: { select: { year: true, make: true, model: true, trim: true } },
          lines: { orderBy: { sortOrder: 'asc' }, take: 1, select: { description: true } },
        },
      }),
      db.job.count({ where: { customerId: id, deletedAt: null } }),
      money
        ? db.invoice.findMany({
            where: { customerId: id },
            orderBy: { number: 'desc' },
            take: HISTORY_LIMIT,
            include: { location: { select: { name: true } }, job: { select: { number: true } } },
          })
        : [],
      money ? db.invoice.aggregate({ where: open, _sum: { totalCents: true, amountPaidCents: true } }) : { _sum: { totalCents: 0, amountPaidCents: 0 } },
    ]);
    const invoicedCents = totals._sum.totalCents ?? 0;
    const paidCents = totals._sum.amountPaidCents ?? 0;
    return {
      jobs: jobs.map((j) => ({
        id: j.id,
        number: j.number,
        status: j.status,
        locationId: j.locationId,
        locationName: j.location.name,
        title: j.lines[0]?.description ?? `Job #${j.number}`,
        vehicle: j.vehicle ? vehicleLabel(j.vehicle) : null,
        scheduledStart: j.scheduledStart?.toISOString() ?? null,
        createdAt: j.createdAt.toISOString(),
        totalCents: j.totalCents,
      })),
      invoices: invoices.map((i) => ({
        id: i.id,
        number: i.number,
        status: i.status,
        locationId: i.locationId,
        locationName: i.location.name,
        jobNumber: i.job.number,
        issueDate: i.issueDate.toISOString().slice(0, 10),
        dueDate: i.dueDate.toISOString().slice(0, 10),
        poNumber: i.poNumber,
        totalCents: i.totalCents,
        balanceCents: i.status === 'VOID' ? 0 : i.totalCents - i.amountPaidCents,
      })),
      jobCount,
      invoicedCents,
      paidCents,
      balanceCents: invoicedCents - paidCents,
    };
  }

  async priceTiers(): Promise<PriceTierOption[]> {
    return this.prisma.db.priceTier.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, code: true, name: true, isDefault: true },
    });
  }

  async create(input: CustomerCreateInput): Promise<CustomerDto> {
    return this.prisma.db.$transaction(async (tx) => {
      await this.assertPriceTier(tx, input.priceTierId);
      const row = await tx.customer.create({
        data: { ...input, displayName: customerDisplayName(input) },
        include: detailInclude,
      });
      await this.audit.record(tx, { entityType: 'Customer', entityId: row.id, action: 'create', after: plain(row) });
      return toDetail(row);
    });
  }

  async update(id: string, input: CustomerUpdateInput): Promise<CustomerDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.customer.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Customer not found');
      const merged = { ...before, ...input };
      if (merged.type === 'BUSINESS' && !merged.companyName) throw new BadRequestException('Enter the company name');
      if (merged.type === 'RETAIL' && !merged.firstName && !merged.lastName) {
        throw new BadRequestException('Enter a first or last name');
      }
      await this.assertPriceTier(tx, input.priceTierId);
      const row = await tx.customer.update({
        where: { id },
        data: { ...input, displayName: customerDisplayName(merged) },
        include: detailInclude,
      });
      await this.audit.record(tx, { entityType: 'Customer', entityId: id, action: 'update', before, after: plain(row) });
      return toDetail(row);
    });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.customer.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Customer not found');
      const row = await tx.customer.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'Customer', entityId: id, action: 'delete', before, after: row });
    });
  }

  async restore(id: string): Promise<CustomerDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.customer.findFirst({ where: { id, deletedAt: { not: null } } });
      if (!before) throw new NotFoundException('Deleted customer not found');
      const row = await tx.customer.update({ where: { id }, data: { deletedAt: null }, include: detailInclude });
      await this.audit.record(tx, { entityType: 'Customer', entityId: id, action: 'restore', before, after: plain(row) });
      return toDetail(row);
    });
  }

  async addVehicle(customerId: string, input: VehicleInput): Promise<VehicleDto> {
    return this.prisma.db.$transaction(async (tx) => {
      if (!(await tx.customer.count({ where: { id: customerId, deletedAt: null } }))) {
        throw new NotFoundException('Customer not found');
      }
      await this.assertVinFree(tx, input.vin);
      const row = await tx.vehicle.create({ data: { ...input, customerId } });
      await this.audit.record(tx, { entityType: 'Vehicle', entityId: row.id, action: 'create', after: row });
      return toVehicleDto(row);
    });
  }

  async updateVehicle(customerId: string, id: string, input: VehicleInput): Promise<VehicleDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.vehicle.findFirst({ where: { id, customerId, deletedAt: null } });
      if (!before) throw new NotFoundException('Vehicle not found');
      await this.assertVinFree(tx, input.vin, id);
      const row = await tx.vehicle.update({ where: { id }, data: input });
      await this.audit.record(tx, { entityType: 'Vehicle', entityId: id, action: 'update', before, after: row });
      return toVehicleDto(row);
    });
  }

  async removeVehicle(customerId: string, id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.vehicle.findFirst({ where: { id, customerId, deletedAt: null } });
      if (!before) throw new NotFoundException('Vehicle not found');
      const row = await tx.vehicle.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'Vehicle', entityId: id, action: 'delete', before, after: row });
    });
  }

  async restoreVehicle(customerId: string, id: string): Promise<VehicleDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.vehicle.findFirst({ where: { id, customerId, deletedAt: { not: null } } });
      if (!before) throw new NotFoundException('Deleted vehicle not found');
      await this.assertVinFree(tx, before.vin, id);
      const row = await tx.vehicle.update({ where: { id }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'Vehicle', entityId: id, action: 'restore', before, after: row });
      return toVehicleDto(row);
    });
  }

  private async assertPriceTier(tx: Tx, id: string | null | undefined): Promise<void> {
    if (id && !(await tx.priceTier.count({ where: { id, deletedAt: null } }))) {
      throw new BadRequestException('Unknown price level');
    }
  }

  /** A VIN identifies one vehicle, so two live records with the same VIN is a data-entry mistake. */
  private async assertVinFree(tx: Tx, vin: string | null | undefined, exceptId?: string): Promise<void> {
    if (!vin) return;
    const other = await tx.vehicle.findFirst({
      where: { vin, deletedAt: null, ...(exceptId ? { id: { not: exceptId } } : {}) },
      select: { customer: { select: { displayName: true } } },
    });
    if (other) throw new ConflictException(`This VIN is already saved under ${other.customer.displayName}`);
  }
}

/** Audit snapshot without the joined rows. */
function plain(row: DetailRow): Omit<DetailRow, 'vehicles' | 'priceTier' | '_count'> {
  const { vehicles: _v, priceTier: _p, _count: _c, ...rest } = row;
  return rest;
}
