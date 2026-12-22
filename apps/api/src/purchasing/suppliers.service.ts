import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  OPEN_PURCHASE_ORDER_STATUSES,
  type SupplierDetailDto,
  type SupplierDto,
  type SupplierInput,
  type SupplierListQuery,
  type SupplierUpdateInput,
} from '@glassdesk/shared';
import type { Supplier } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

const toDto = (s: Supplier, openOrders: number): SupplierDto => ({
  id: s.id,
  name: s.name,
  contactName: s.contactName,
  phone: s.phone,
  email: s.email,
  accountNumber: s.accountNumber,
  notes: s.notes,
  deletedAt: s.deletedAt?.toISOString() ?? null,
  openOrders,
});

/** Businesses we buy parts from. Shared by every location; soft-deleted with a restore. */
@Injectable()
export class SuppliersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(q: SupplierListQuery): Promise<SupplierDto[]> {
    const db = this.prisma.db;
    const [rows, open] = await Promise.all([
      db.supplier.findMany({
        where: {
          ...(q.includeDeleted ? {} : { deletedAt: null }),
          ...(q.q ? { name: { contains: q.q, mode: 'insensitive' } } : {}),
        },
        orderBy: { name: 'asc' },
      }),
      this.openOrders(),
    ]);
    return rows.map((s) => toDto(s, open.get(s.id) ?? 0));
  }

  async get(id: string): Promise<SupplierDetailDto> {
    const db = this.prisma.db;
    const row = await db.supplier.findFirst({
      where: { id },
      include: { parts: { include: { item: { select: { code: true, name: true } } }, orderBy: { item: { code: 'asc' } } } },
    });
    if (!row) throw new NotFoundException('Supplier not found');
    const open = await this.openOrders(id);
    return {
      ...toDto(row, open.get(id) ?? 0),
      parts: row.parts.map((p) => ({ itemId: p.itemId, code: p.item.code, name: p.item.name, supplierCode: p.supplierCode })),
    };
  }

  async create(input: SupplierInput): Promise<SupplierDetailDto> {
    const id = await this.prisma.db.$transaction(async (tx) => {
      const row = await tx.supplier.create({ data: input });
      await this.audit.record(tx, { entityType: 'Supplier', entityId: row.id, action: 'create', after: row });
      return row.id;
    });
    return this.get(id);
  }

  async update(id: string, input: SupplierUpdateInput): Promise<SupplierDetailDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.supplier.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Supplier not found');
      const row = await tx.supplier.update({ where: { id }, data: input });
      await this.audit.record(tx, { entityType: 'Supplier', entityId: id, action: 'update', before, after: row });
    });
    return this.get(id);
  }

  async remove(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.supplier.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Supplier not found');
      // Orders this user can see. Another shop's open orders still work with a deleted supplier
      // (they keep showing its name and can be received), so they don't block this.
      const waiting = await tx.purchaseOrder.count({
        where: { supplierId: id, status: { in: ['DRAFT', ...OPEN_PURCHASE_ORDER_STATUSES] } },
      });
      if (waiting) throw new BadRequestException('This supplier has orders that are not finished. Receive, close or cancel them first.');
      const row = await tx.supplier.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'Supplier', entityId: id, action: 'delete', before, after: row });
    });
  }

  async restore(id: string): Promise<SupplierDetailDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.supplier.findFirst({ where: { id, deletedAt: { not: null } } });
      if (!before) throw new NotFoundException('Deleted supplier not found');
      const row = await tx.supplier.update({ where: { id }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'Supplier', entityId: id, action: 'restore', before, after: row });
    });
    return this.get(id);
  }

  /** Orders placed and still waiting for delivery, per supplier, at the locations being viewed. */
  private async openOrders(supplierId?: string): Promise<Map<string, number>> {
    const rows = await this.prisma.db.purchaseOrder.groupBy({
      by: ['supplierId'],
      where: { status: { in: [...OPEN_PURCHASE_ORDER_STATUSES] }, ...(supplierId ? { supplierId } : {}) },
      _count: { _all: true },
    });
    return new Map(rows.map((r) => [r.supplierId, r._count._all]));
  }
}
