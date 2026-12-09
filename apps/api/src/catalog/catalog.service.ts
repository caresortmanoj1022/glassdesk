import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  CATALOG_PAGE_SIZE,
  type CatalogItemCreateInput,
  type CatalogItemDto,
  type CatalogItemUpdateInput,
  type CatalogListQuery,
  type DisclaimerCreateInput,
  type DisclaimerDto,
  type DisclaimerUpdateInput,
  type Paginated,
  type PriceTierCreateInput,
  type PriceTierDto,
  type PriceTierUpdateInput,
  type TaxRateCreateInput,
  type TaxRateDto,
  type TaxRateUpdateInput,
} from '@glassdesk/shared';
import type { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import type { Tx } from '../prisma/types';

const itemInclude = {
  prices: { select: { priceTierId: true, priceCents: true }, where: { priceTier: { deletedAt: null } } },
} satisfies Prisma.CatalogItemInclude;
type ItemRow = Prisma.CatalogItemGetPayload<{ include: typeof itemInclude }>;

function toItem(i: ItemRow): CatalogItemDto {
  return {
    id: i.id,
    kind: i.kind,
    code: i.code,
    name: i.name,
    description: i.description,
    unit: i.unit,
    defaultPriceCents: i.defaultPriceCents,
    taxable: i.taxable,
    trackInventory: i.trackInventory,
    disclaimerId: i.disclaimerId,
    isActive: i.isActive,
    prices: i.prices,
    deletedAt: i.deletedAt?.toISOString() ?? null,
  };
}

/**
 * The price list: services and glass parts, price levels, tax rates and invoice disclaimers.
 * All of it is shared by every location (global models), so the scoped client adds no filter.
 * Jobs copy prices and tax onto their own lines, so changes here never alter existing jobs.
 */
@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  // ───────────── Items

  async listItems(q: CatalogListQuery): Promise<Paginated<CatalogItemDto>> {
    const where: Prisma.CatalogItemWhereInput = {
      ...(q.includeDeleted ? {} : { deletedAt: null }),
      ...(q.activeOnly ? { isActive: true } : {}),
      ...(q.kind ? { kind: q.kind } : {}),
    };
    if (q.q) {
      const contains = { contains: q.q, mode: 'insensitive' } as const;
      where.OR = [{ code: contains }, { name: contains }, { description: contains }];
    }
    const rows = await this.prisma.db.catalogItem.findMany({
      where,
      include: itemInclude,
      orderBy: [{ kind: 'desc' }, { code: 'asc' }],
      skip: q.cursor,
      take: CATALOG_PAGE_SIZE + 1,
    });
    const more = rows.length > CATALOG_PAGE_SIZE;
    return { items: rows.slice(0, CATALOG_PAGE_SIZE).map(toItem), nextCursor: more ? String(q.cursor + CATALOG_PAGE_SIZE) : null };
  }

  async getItem(id: string): Promise<CatalogItemDto> {
    const row = await this.prisma.db.catalogItem.findUnique({ where: { id }, include: itemInclude });
    if (!row) throw new NotFoundException('Item not found');
    return toItem(row);
  }

  async createItem(input: CatalogItemCreateInput): Promise<CatalogItemDto> {
    return this.prisma.db.$transaction(async (tx) => {
      await this.assertCodeFree(tx, input.code);
      await this.checkRefs(tx, input);
      const { prices, ...data } = input;
      const row = await tx.catalogItem.create({
        data: { ...data, prices: prices?.length ? { create: prices } : undefined },
        include: itemInclude,
      });
      await this.audit.record(tx, { entityType: 'CatalogItem', entityId: row.id, action: 'create', after: toItem(row) });
      return toItem(row);
    });
  }

  async updateItem(id: string, input: CatalogItemUpdateInput): Promise<CatalogItemDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.catalogItem.findUnique({ where: { id }, include: itemInclude });
      if (!before || before.deletedAt) throw new NotFoundException('Item not found');
      if (input.code && input.code !== before.code) await this.assertCodeFree(tx, input.code);
      await this.checkRefs(tx, input);
      const { prices, ...data } = input;
      if (prices) {
        await tx.catalogItemPrice.deleteMany({ where: { itemId: id } });
        if (prices.length) await tx.catalogItemPrice.createMany({ data: prices.map((p) => ({ ...p, itemId: id })) });
      }
      const row = await tx.catalogItem.update({ where: { id }, data, include: itemInclude });
      await this.audit.record(tx, { entityType: 'CatalogItem', entityId: id, action: 'update', before: toItem(before), after: toItem(row) });
      return toItem(row);
    });
  }

  async removeItem(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.catalogItem.findUnique({ where: { id } });
      if (!before || before.deletedAt) throw new NotFoundException('Item not found');
      const row = await tx.catalogItem.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
      await this.audit.record(tx, { entityType: 'CatalogItem', entityId: id, action: 'delete', before, after: row });
    });
  }

  async restoreItem(id: string): Promise<CatalogItemDto> {
    return this.prisma.db.$transaction(async (tx) => {
      const before = await tx.catalogItem.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Item not found');
      if (!before.deletedAt) throw new ConflictException('This item is not deleted');
      const row = await tx.catalogItem.update({ where: { id }, data: { deletedAt: null, isActive: true }, include: itemInclude });
      await this.audit.record(tx, { entityType: 'CatalogItem', entityId: id, action: 'restore', before, after: toItem(row) });
      return toItem(row);
    });
  }

  /** Codes stay unique even after delete, so old jobs keep pointing at one item. */
  private async assertCodeFree(tx: Tx, code: string): Promise<void> {
    const clash = await tx.catalogItem.findUnique({ where: { code }, select: { deletedAt: true } });
    if (clash) {
      throw new ConflictException(
        clash.deletedAt ? `Code ${code} belongs to a deleted item. Restore it instead.` : `Code ${code} is already on the price list`,
      );
    }
  }

  private async checkRefs(tx: Tx, input: CatalogItemUpdateInput): Promise<void> {
    if (input.disclaimerId) {
      const d = await tx.disclaimer.findFirst({ where: { id: input.disclaimerId, deletedAt: null } });
      if (!d) throw new BadRequestException('That disclaimer does not exist');
    }
    if (input.prices?.length) {
      const ids = input.prices.map((p) => p.priceTierId);
      const found = await tx.priceTier.count({ where: { id: { in: ids }, deletedAt: null } });
      if (found !== ids.length) throw new BadRequestException('One of the price levels does not exist');
    }
  }

  // ───────────── Price levels

  async listTiers(includeDeleted = false): Promise<PriceTierDto[]> {
    const rows = await this.prisma.db.priceTier.findMany({
      where: includeDeleted ? {} : { deletedAt: null },
      include: { _count: { select: { customers: { where: { deletedAt: null } } } } },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map((t) => ({
      id: t.id,
      code: t.code,
      name: t.name,
      isDefault: t.isDefault,
      sortOrder: t.sortOrder,
      customerCount: t._count.customers,
      deletedAt: t.deletedAt?.toISOString() ?? null,
    }));
  }

  async createTier(input: PriceTierCreateInput): Promise<PriceTierDto> {
    const id = await this.prisma.db.$transaction(async (tx) => {
      const clash = await tx.priceTier.findUnique({ where: { code: input.code } });
      if (clash) throw new ConflictException(`Price level ${input.code} already exists`);
      const hasDefault = (await tx.priceTier.count({ where: { isDefault: true, deletedAt: null } })) > 0;
      const isDefault = input.isDefault || !hasDefault;
      if (isDefault) await tx.priceTier.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
      const row = await tx.priceTier.create({ data: { ...input, isDefault } });
      await this.audit.record(tx, { entityType: 'PriceTier', entityId: row.id, action: 'create', after: row });
      return row.id;
    });
    return this.tierDto(id);
  }

  async updateTier(id: string, input: PriceTierUpdateInput): Promise<PriceTierDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.priceTier.findUnique({ where: { id } });
      if (!before || before.deletedAt) throw new NotFoundException('Price level not found');
      if (input.code && input.code !== before.code && (await tx.priceTier.findUnique({ where: { code: input.code } }))) {
        throw new ConflictException(`Price level ${input.code} already exists`);
      }
      if (input.isDefault === false && before.isDefault) {
        throw new BadRequestException('Make another price level the default instead');
      }
      if (input.isDefault) await tx.priceTier.updateMany({ where: { isDefault: true, id: { not: id } }, data: { isDefault: false } });
      const row = await tx.priceTier.update({ where: { id }, data: input });
      await this.audit.record(tx, { entityType: 'PriceTier', entityId: id, action: 'update', before, after: row });
    });
    return this.tierDto(id);
  }

  async removeTier(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.priceTier.findUnique({ where: { id }, include: { _count: { select: { customers: { where: { deletedAt: null } } } } } });
      if (!before || before.deletedAt) throw new NotFoundException('Price level not found');
      if (before.isDefault) throw new ConflictException('The default price level cannot be deleted');
      if (before._count.customers > 0) {
        throw new ConflictException(`${before._count.customers} customer(s) use this price level. Move them to another level first.`);
      }
      const { _count, ...plain } = before;
      const row = await tx.priceTier.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'PriceTier', entityId: id, action: 'delete', before: plain, after: row });
    });
  }

  async restoreTier(id: string): Promise<PriceTierDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.priceTier.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Price level not found');
      if (!before.deletedAt) throw new ConflictException('This price level is not deleted');
      const row = await tx.priceTier.update({ where: { id }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'PriceTier', entityId: id, action: 'restore', before, after: row });
    });
    return this.tierDto(id);
  }

  private async tierDto(id: string): Promise<PriceTierDto> {
    const t = (await this.listTiers(true)).find((x) => x.id === id);
    if (!t) throw new NotFoundException('Price level not found');
    return t;
  }

  // ───────────── Tax rates

  async listTaxRates(): Promise<TaxRateDto[]> {
    const rows = await this.prisma.db.taxRate.findMany({
      include: { _count: { select: { locations: true } } },
      orderBy: { code: 'asc' },
    });
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      rateBps: r.rateBps,
      isActive: r.isActive,
      locationCount: r._count.locations,
    }));
  }

  async createTaxRate(input: TaxRateCreateInput): Promise<TaxRateDto> {
    const id = await this.prisma.db.$transaction(async (tx) => {
      if (await tx.taxRate.findUnique({ where: { code: input.code } })) throw new ConflictException(`Tax rate ${input.code} already exists`);
      const row = await tx.taxRate.create({ data: input });
      await this.audit.record(tx, { entityType: 'TaxRate', entityId: row.id, action: 'create', after: row });
      return row.id;
    });
    return (await this.listTaxRates()).find((r) => r.id === id)!;
  }

  /**
   * Changing a rate affects new and edited job lines only. Lines keep the rate they
   * were written with, and invoices never recompute (rule 3).
   */
  async updateTaxRate(id: string, input: TaxRateUpdateInput): Promise<TaxRateDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.taxRate.findUnique({ where: { id }, include: { _count: { select: { locations: true } } } });
      if (!before) throw new NotFoundException('Tax rate not found');
      if (input.code && input.code !== before.code && (await tx.taxRate.findUnique({ where: { code: input.code } }))) {
        throw new ConflictException(`Tax rate ${input.code} already exists`);
      }
      if (input.isActive === false && before._count.locations > 0) {
        throw new ConflictException('A location uses this tax rate. Give the location another rate first.');
      }
      const { _count, ...plain } = before;
      const row = await tx.taxRate.update({ where: { id }, data: input });
      await this.audit.record(tx, { entityType: 'TaxRate', entityId: id, action: 'update', before: plain, after: row });
    });
    return (await this.listTaxRates()).find((r) => r.id === id)!;
  }

  // ───────────── Disclaimers

  async listDisclaimers(includeDeleted = false): Promise<DisclaimerDto[]> {
    const [rows, settings] = await Promise.all([
      this.prisma.db.disclaimer.findMany({
        where: includeDeleted ? {} : { deletedAt: null },
        include: { _count: { select: { items: { where: { deletedAt: null } } } } },
        orderBy: { name: 'asc' },
      }),
      this.prisma.db.businessSettings.findUnique({ where: { id: 1 }, select: { defaultDisclaimerId: true } }),
    ]);
    return rows.map((d) => ({
      id: d.id,
      name: d.name,
      body: d.body,
      itemCount: d._count.items,
      isBusinessDefault: settings?.defaultDisclaimerId === d.id,
      deletedAt: d.deletedAt?.toISOString() ?? null,
    }));
  }

  async createDisclaimer(input: DisclaimerCreateInput): Promise<DisclaimerDto> {
    const id = await this.prisma.db.$transaction(async (tx) => {
      const row = await tx.disclaimer.create({ data: input });
      await this.audit.record(tx, { entityType: 'Disclaimer', entityId: row.id, action: 'create', after: row });
      return row.id;
    });
    return this.disclaimerDto(id);
  }

  async updateDisclaimer(id: string, input: DisclaimerUpdateInput): Promise<DisclaimerDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.disclaimer.findUnique({ where: { id } });
      if (!before || before.deletedAt) throw new NotFoundException('Disclaimer not found');
      const row = await tx.disclaimer.update({ where: { id }, data: input });
      await this.audit.record(tx, { entityType: 'Disclaimer', entityId: id, action: 'update', before, after: row });
    });
    return this.disclaimerDto(id);
  }

  async removeDisclaimer(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.disclaimer.findUnique({ where: { id } });
      if (!before || before.deletedAt) throw new NotFoundException('Disclaimer not found');
      const settings = await tx.businessSettings.findUnique({ where: { id: 1 }, select: { defaultDisclaimerId: true } });
      if (settings?.defaultDisclaimerId === id) {
        throw new ConflictException('This is the business default disclaimer. Choose another default in Business settings first.');
      }
      const row = await tx.disclaimer.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'Disclaimer', entityId: id, action: 'delete', before, after: row });
    });
  }

  async restoreDisclaimer(id: string): Promise<DisclaimerDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.disclaimer.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Disclaimer not found');
      if (!before.deletedAt) throw new ConflictException('This disclaimer is not deleted');
      const row = await tx.disclaimer.update({ where: { id }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'Disclaimer', entityId: id, action: 'restore', before, after: row });
    });
    return this.disclaimerDto(id);
  }

  private async disclaimerDto(id: string): Promise<DisclaimerDto> {
    const d = (await this.listDisclaimers(true)).find((x) => x.id === id);
    if (!d) throw new NotFoundException('Disclaimer not found');
    return d;
  }
}
