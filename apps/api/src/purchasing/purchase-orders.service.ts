import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  APP_CONFIG,
  OPEN_PURCHASE_ORDER_STATUSES,
  type JobPartOnOrderDto,
  type PurchaseOrderCloseInput,
  type PurchaseOrderDetailsInput,
  type PurchaseOrderDto,
  type PurchaseOrderInput,
  type PurchaseOrderListQuery,
  type PurchaseOrderReceiveInput,
  type PurchaseOrderStatus,
  type PurchaseOrderSummaryDto,
} from '@glassdesk/shared';
import type { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import type { Tx } from '../prisma/types';
import { QuickBooksOutbox } from '../quickbooks/quickbooks.queue';
import { SequencesService } from '../sequences/sequences.service';
import { StockService } from '../stock/stock.service';

const toMilli = (d: Prisma.Decimal | null | undefined) => (d ? Math.round(Number(d) * 1000) : 0);
const toQty = (milli: number) => milli / 1000;
const decimal = (milli: number) => (milli / 1000).toFixed(3);
/** round(milli × cents / 1000), half up: the cost of a quantity. Quantities and costs here are never negative. */
const lineCost = (milli: number, unitCents: number) => Number((BigInt(milli) * BigInt(unitCents) * 2n + 1000n) / 2000n);
const isoDay = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
/** Each line can mean a locked ledger write; give big deliveries room. */
const TIMEOUT_MS = 60_000;

const include = {
  location: { select: { code: true } },
  supplier: { select: { id: true, name: true } },
  lines: {
    orderBy: { sortOrder: 'asc' },
    include: {
      item: { select: { code: true, name: true, unit: true } },
      job: { select: { id: true, number: true, customer: { select: { displayName: true } } } },
      movements: { select: { quantity: true, valueCents: true, note: true, createdAt: true, createdById: true }, orderBy: { createdAt: 'asc' } },
    },
  },
} satisfies Prisma.PurchaseOrderInclude;
type Row = Prisma.PurchaseOrderGetPayload<{ include: typeof include }>;

const STATUS_FILTER: Record<PurchaseOrderListQuery['status'], PurchaseOrderStatus[] | undefined> = {
  draft: ['DRAFT'],
  open: [...OPEN_PURCHASE_ORDER_STATUSES],
  received: ['RECEIVED'],
  cancelled: ['CANCELLED'],
  all: undefined,
};

/**
 * Orders to suppliers, one location each. A draft can change freely; once placed only its
 * reference, expected date and note can. Deliveries post PURCHASE movements to the stock ledger
 * against each line, at the cost paid, and are never changed (a wrong delivery is put right with
 * a stock adjustment, e.g. "Returned to supplier").
 */
@Injectable()
export class PurchaseOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sequences: SequencesService,
    private readonly stock: StockService,
    private readonly quickbooks: QuickBooksOutbox,
  ) {}

  async list(q: PurchaseOrderListQuery): Promise<PurchaseOrderSummaryDto[]> {
    const statuses = STATUS_FILTER[q.status];
    const rows = await this.prisma.db.purchaseOrder.findMany({
      where: { ...(statuses ? { status: { in: statuses } } : {}), ...(q.supplierId ? { supplierId: q.supplierId } : {}) },
      include,
      orderBy: { number: 'desc' },
      take: 200,
    });
    return rows.map((r) => this.toSummary(r));
  }

  async get(id: string): Promise<PurchaseOrderDto> {
    const row = await this.prisma.db.purchaseOrder.findFirst({ where: { id }, include });
    if (!row) throw new NotFoundException('Purchase order not found');
    const userIds = [row.createdById, row.orderedById, row.closedById, ...row.lines.flatMap((l) => l.movements.map((m) => m.createdById))];
    const users = await this.prisma.db.user.findMany({
      where: { id: { in: [...new Set(userIds.filter((u): u is string => !!u))] } },
      select: { id: true, name: true },
    });
    const name = (uid: string | null) => (uid ? (users.find((u) => u.id === uid)?.name ?? null) : null);

    // One delivery = the movements written together (same transaction, so the same timestamp and person).
    const deliveries = new Map<string, PurchaseOrderDto['deliveries'][number]>();
    for (const l of row.lines) {
      for (const m of l.movements) {
        const key = `${m.createdAt.toISOString()}|${m.createdById}`;
        const d = deliveries.get(key) ?? { at: m.createdAt.toISOString(), by: name(m.createdById), note: deliveryNote(m.note), lines: [] };
        d.lines.push({ lineId: l.id, code: l.item.code, quantity: toQty(toMilli(m.quantity)), valueCents: m.valueCents });
        deliveries.set(key, d);
      }
    }
    return {
      ...this.toSummary(row),
      note: row.note,
      createdBy: name(row.createdById),
      orderedBy: name(row.orderedById),
      closedAt: row.closedAt?.toISOString() ?? null,
      closedBy: name(row.closedById),
      closeReason: row.closeReason,
      lines: row.lines.map((l) => {
        const qty = toMilli(l.quantity);
        return {
          id: l.id,
          itemId: l.itemId,
          code: l.item.code,
          name: l.item.name,
          unit: l.item.unit,
          supplierCode: l.supplierCode,
          quantity: toQty(qty),
          unitCostCents: l.unitCostCents,
          totalCents: lineCost(qty, l.unitCostCents),
          received: toQty(received(l)),
          job: l.job ? { id: l.job.id, number: l.job.number, customerName: l.job.customer.displayName } : null,
        };
      }),
      deliveries: [...deliveries.values()].sort((a, b) => a.at.localeCompare(b.at)),
    };
  }

  /** A new draft. */
  async create(input: PurchaseOrderInput): Promise<PurchaseOrderDto> {
    const auth = requireAuth();
    const locationId = input.locationId ?? auth.activeLocationId;
    if (!locationId) throw new BadRequestException('Choose the location this order is for');
    const id = await this.prisma.db.$transaction(async (tx) => {
      if (!(await tx.location.count({ where: { id: locationId, deletedAt: null } }))) throw new BadRequestException('Choose the location this order is for');
      await this.checkSupplier(tx, input.supplierId);
      await this.checkLines(tx, locationId, input.lines);
      const number = await this.sequences.next(tx, 'purchase_order');
      const order = await tx.purchaseOrder.create({
        data: {
          number,
          locationId,
          supplierId: input.supplierId,
          supplierReference: input.supplierReference ?? null,
          expectedDate: input.expectedDate ? new Date(input.expectedDate) : null,
          note: input.note ?? null,
          createdById: auth.actingUserId ?? auth.userId,
        },
      });
      const lines = await this.writeLines(tx, order.id, input);
      await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: order.id, action: 'create', after: { ...order, lines }, locationId });
      return order.id;
    });
    return this.get(id);
  }

  /** Rewrite a draft: supplier, details and lines. */
  async replace(id: string, input: PurchaseOrderInput): Promise<PurchaseOrderDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.lockOrder(tx, id);
      if (before.status !== 'DRAFT') throw new BadRequestException('This order has been placed, so its parts can no longer change. Cancel it and start a new one.');
      if (input.locationId && input.locationId !== before.locationId) throw new BadRequestException('An order stays at its location. Start a new order for the other location.');
      await this.checkSupplier(tx, input.supplierId);
      await this.checkLines(tx, before.locationId, input.lines);
      const order = await tx.purchaseOrder.update({
        where: { id },
        data: {
          supplierId: input.supplierId,
          supplierReference: input.supplierReference ?? null,
          expectedDate: input.expectedDate ? new Date(input.expectedDate) : null,
          note: input.note ?? null,
        },
      });
      await tx.purchaseOrderLine.deleteMany({ where: { orderId: id } });
      const lines = await this.writeLines(tx, id, input);
      await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: id, action: 'update', before, after: { ...order, lines }, locationId: before.locationId });
    });
    return this.get(id);
  }

  /** Reference, expected date and note: these can change at any time until the order is cancelled. */
  async updateDetails(id: string, input: PurchaseOrderDetailsInput): Promise<PurchaseOrderDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.lockOrder(tx, id);
      if (before.status === 'CANCELLED') throw new BadRequestException('This order was cancelled');
      const after = await tx.purchaseOrder.update({
        where: { id },
        data: {
          ...(input.supplierReference !== undefined ? { supplierReference: input.supplierReference } : {}),
          ...(input.expectedDate !== undefined ? { expectedDate: input.expectedDate ? new Date(input.expectedDate) : null } : {}),
          ...(input.note !== undefined ? { note: input.note } : {}),
        },
      });
      await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: id, action: 'update', before, after, locationId: before.locationId });
    });
    return this.get(id);
  }

  /** The draft has gone to the supplier. */
  async place(id: string): Promise<PurchaseOrderDto> {
    const auth = requireAuth();
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.lockOrder(tx, id);
      if (before.status !== 'DRAFT') throw new BadRequestException('This order has already been placed');
      if (!(await tx.purchaseOrderLine.count({ where: { orderId: id } }))) throw new BadRequestException('Add at least one part before placing the order');
      const after = await tx.purchaseOrder.update({
        where: { id },
        data: { status: 'ORDERED', orderedAt: new Date(), orderedById: auth.actingUserId ?? auth.userId },
      });
      await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: id, action: 'place', before, after, locationId: before.locationId });
    });
    return this.get(id);
  }

  /** Some or all of the order arrived: stock comes in at the cost paid. */
  async receive(id: string, input: PurchaseOrderReceiveInput): Promise<PurchaseOrderDto> {
    await this.prisma.db.$transaction(
      async (tx) => {
        const before = await this.lockOrder(tx, id);
        if (before.status === 'DRAFT') throw new BadRequestException('Place the order before receiving it');
        if (!OPEN_PURCHASE_ORDER_STATUSES.includes(before.status)) throw new BadRequestException('Nothing more is expected on this order');
        const lines = await tx.purchaseOrderLine.findMany({
          where: { orderId: id },
          include: { item: { select: { code: true } }, movements: { select: { quantity: true } } },
        });
        // One time for the whole delivery, so its lines group together on the order.
        const at = new Date();
        const posted: { lineId: string; itemId: string; quantity: number; valueCents: number }[] = [];
        let firstMovementId: string | null = null;
        for (const r of [...input.lines].sort((a, b) => a.lineId.localeCompare(b.lineId))) {
          const line = lines.find((l) => l.id === r.lineId);
          if (!line) throw new BadRequestException('A line is not on this order');
          const outstanding = toMilli(line.quantity) - received(line);
          if (r.quantity > outstanding) {
            throw new BadRequestException(`Only ${toQty(Math.max(outstanding, 0))} of ${line.item.code} is still to come on this order`);
          }
          const m = await this.stock.postPurchase(tx, {
            locationId: before.locationId,
            itemId: line.itemId,
            quantityMilli: r.quantity,
            unitCostCents: r.unitCostCents ?? line.unitCostCents,
            orderLineId: line.id,
            note: `PO #${before.number}${input.note ? `: ${input.note}` : ''}`,
            at,
          });
          firstMovementId ??= m.id;
          line.movements.push({ quantity: m.quantity });
          posted.push({ lineId: line.id, itemId: line.itemId, quantity: toQty(r.quantity), valueCents: m.valueCents });
        }
        const complete = lines.every((l) => received(l) >= toMilli(l.quantity));
        const after = await tx.purchaseOrder.update({ where: { id }, data: { status: complete ? 'RECEIVED' : 'PARTLY_RECEIVED' } });
        await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: id, action: 'receive', before, after: { ...after, delivered: posted }, locationId: before.locationId });
        // Each delivery becomes one supplier bill in QuickBooks.
        if (firstMovementId) {
          const supplier = await tx.supplier.findUniqueOrThrow({ where: { id: before.supplierId }, select: { name: true } });
          await this.quickbooks.record(tx, {
            entityType: 'Bill',
            entityId: firstMovementId,
            action: 'send',
            locationId: before.locationId,
            label: `Bill · PO #${before.number} · ${supplier.name}`,
            day: new Intl.DateTimeFormat('en-CA', { timeZone: APP_CONFIG.defaultTimezone }).format(at),
          });
        }
      },
      { timeout: TIMEOUT_MS },
    );
    return this.get(id);
  }

  /** Call off an order before anything arrived. */
  async cancel(id: string, input: PurchaseOrderCloseInput): Promise<PurchaseOrderDto> {
    const auth = requireAuth();
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.lockOrder(tx, id);
      if (before.status !== 'DRAFT' && before.status !== 'ORDERED') {
        throw new BadRequestException(
          before.status === 'PARTLY_RECEIVED' ? 'Part of this order has arrived. Close it instead, to stop waiting for the rest.' : 'This order is already finished',
        );
      }
      const after = await tx.purchaseOrder.update({
        where: { id },
        data: { status: 'CANCELLED', closedAt: new Date(), closedById: auth.actingUserId ?? auth.userId, closeReason: input.reason },
      });
      await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: id, action: 'cancel', before, after, locationId: before.locationId });
    });
    return this.get(id);
  }

  /** Stop waiting for the rest of a part-delivered order (out of stock, discontinued...). */
  async close(id: string, input: PurchaseOrderCloseInput): Promise<PurchaseOrderDto> {
    const auth = requireAuth();
    await this.prisma.db.$transaction(async (tx) => {
      const before = await this.lockOrder(tx, id);
      if (before.status !== 'PARTLY_RECEIVED') {
        throw new BadRequestException(before.status === 'ORDERED' ? 'Nothing has arrived on this order. Cancel it instead.' : 'Only a part-received order can be closed');
      }
      const after = await tx.purchaseOrder.update({
        where: { id },
        data: { status: 'RECEIVED', closedAt: new Date(), closedById: auth.actingUserId ?? auth.userId, closeReason: input.reason },
      });
      await this.audit.record(tx, { entityType: 'PurchaseOrder', entityId: id, action: 'close', before, after, locationId: before.locationId });
    });
    return this.get(id);
  }

  /** Parts ordered for a job, for its page. Placed orders only. */
  async forJob(jobId: string): Promise<JobPartOnOrderDto[]> {
    const lines = await this.prisma.db.purchaseOrderLine.findMany({
      where: { jobId, order: { status: { in: [...OPEN_PURCHASE_ORDER_STATUSES, 'RECEIVED'] } } },
      include: {
        item: { select: { code: true, name: true } },
        order: { select: { id: true, number: true, status: true, expectedDate: true, supplier: { select: { name: true } } } },
        movements: { select: { quantity: true } },
      },
      orderBy: [{ order: { number: 'asc' } }, { sortOrder: 'asc' }],
    });
    return lines.map((l) => ({
      orderId: l.order.id,
      orderNumber: l.order.number,
      status: l.order.status,
      supplierName: l.order.supplier.name,
      expectedDate: isoDay(l.order.expectedDate),
      code: l.item.code,
      name: l.item.name,
      quantity: toQty(toMilli(l.quantity)),
      received: toQty(received(l)),
    }));
  }

  /**
   * Reads the order after taking its row lock (the update), so two people placing, receiving or
   * cancelling the same order at once go one after the other.
   */
  private async lockOrder(tx: Tx, id: string) {
    const found = await tx.purchaseOrder.findFirst({ where: { id }, select: { id: true } });
    if (!found) throw new NotFoundException('Purchase order not found');
    await tx.purchaseOrder.update({ where: { id }, data: { updatedAt: new Date() } });
    return tx.purchaseOrder.findFirstOrThrow({ where: { id } });
  }

  private async checkSupplier(tx: Tx, supplierId: string) {
    if (!(await tx.supplier.count({ where: { id: supplierId, deletedAt: null } }))) throw new BadRequestException('Choose a supplier');
  }

  private async checkLines(tx: Tx, locationId: string, lines: PurchaseOrderInput['lines']) {
    const itemIds = [...new Set(lines.map((l) => l.itemId))];
    const items = await tx.catalogItem.count({ where: { id: { in: itemIds }, trackInventory: true, deletedAt: null } });
    if (items !== itemIds.length) throw new BadRequestException('Only parts tracked in stock can be ordered');
    const jobIds = [...new Set(lines.map((l) => l.jobId).filter((j): j is string => !!j))];
    if (!jobIds.length) return;
    const jobs = await tx.job.findMany({ where: { id: { in: jobIds }, deletedAt: null }, select: { id: true, number: true, locationId: true, status: true } });
    for (const jobId of jobIds) {
      const job = jobs.find((j) => j.id === jobId);
      if (!job) throw new BadRequestException('A job on this order was not found');
      if (job.locationId !== locationId) throw new BadRequestException(`Job #${job.number} is at another location`);
      if (job.status === 'CANCELLED') throw new BadRequestException(`Job #${job.number} is cancelled`);
    }
  }

  /** Writes the lines of a draft and remembers the supplier's part numbers. */
  private async writeLines(tx: Tx, orderId: string, input: PurchaseOrderInput) {
    const data = input.lines.map((l, i) => ({
      orderId,
      sortOrder: i,
      itemId: l.itemId,
      supplierCode: l.supplierCode ?? null,
      quantity: decimal(l.quantity),
      unitCostCents: l.unitCostCents,
      jobId: l.jobId ?? null,
    }));
    if (data.length) await tx.purchaseOrderLine.createMany({ data });
    for (const l of input.lines) {
      if (!l.supplierCode) continue;
      await tx.supplierPart.upsert({
        where: { supplierId_itemId: { supplierId: input.supplierId, itemId: l.itemId } },
        create: { supplierId: input.supplierId, itemId: l.itemId, supplierCode: l.supplierCode },
        update: { supplierCode: l.supplierCode },
      });
    }
    return data;
  }

  private toSummary(r: Row): PurchaseOrderSummaryDto {
    return {
      id: r.id,
      number: r.number,
      status: r.status,
      locationId: r.locationId,
      locationCode: r.location.code,
      supplier: r.supplier,
      supplierReference: r.supplierReference,
      expectedDate: isoDay(r.expectedDate),
      createdAt: r.createdAt.toISOString(),
      orderedAt: r.orderedAt?.toISOString() ?? null,
      totalCents: r.lines.reduce((t, l) => t + lineCost(toMilli(l.quantity), l.unitCostCents), 0),
      lineCount: r.lines.length,
      linesOutstanding: r.lines.filter((l) => received(l) < toMilli(l.quantity)).length,
    };
  }
}

/** Thousandths delivered so far on a line. */
function received(l: { movements: { quantity: Prisma.Decimal }[] }): number {
  return l.movements.reduce((t, m) => t + toMilli(m.quantity), 0);
}

/** The note typed on a delivery, without the "PO #12" prefix every delivery movement carries. */
function deliveryNote(note: string | null): string | null {
  const i = note?.indexOf(': ') ?? -1;
  return note && i >= 0 ? note.slice(i + 2) : null;
}
