import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  STOCK_REASONS,
  type StockAdjustmentInput,
  type StockItemDetailDto,
  type StockItemDto,
  type StockLevelDto,
  type StockListQuery,
  type StockMovementDto,
  type StockReason,
  type StockSettingInput,
} from '@glassdesk/shared';
import { Prisma, type StockMovementType } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import type { Tx } from '../prisma/types';

const MOVEMENT_PAGE = 100;
/** Job statuses where the job's parts have been used. */
const PARTS_USED = new Set(['COMPLETED', 'INVOICED', 'PAID']);

const toMilli = (d: Prisma.Decimal | null | undefined) => (d ? Math.round(Number(d) * 1000) : 0);
const toQty = (milli: number) => milli / 1000;
const decimal = (milli: number) => (milli / 1000).toFixed(3);

/** round(a × b / c), half away from zero, without overflowing. */
function mulDiv(a: number, b: number, c: number): number {
  const n = BigInt(a) * BigInt(b);
  const d = BigInt(c);
  const neg = n < 0n !== d < 0n;
  const an = n < 0n ? -n : n;
  const ad = d < 0n ? -d : d;
  const q = (an * 2n + ad) / (ad * 2n);
  return Number(neg ? -q : q);
}

interface Post {
  locationId: string;
  itemId: string;
  type: StockMovementType;
  /** Signed thousandths. */
  quantityMilli: number;
  reason?: StockReason | null;
  note?: string | null;
  jobId?: string | null;
  countId?: string | null;
  transferId?: string | null;
  orderLineId?: string | null;
  /** Cost of one unit for stock coming in; otherwise the current average cost is used. */
  unitCostCents?: number;
  /** Exact value to record (used to put back a job's parts at the value they left with). */
  valueCents?: number;
  /** When it happened, if several movements must share one time (a delivery); otherwise now. */
  at?: Date;
}

/**
 * Stock is never stored, only derived: on hand = sum of ledger quantities, value = sum of
 * ledger values. Stock going out is valued at the location's average cost at that moment.
 */
@Injectable()
export class StockService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(q: StockListQuery): Promise<StockItemDto[]> {
    const db = this.prisma.db;
    const search = q.q?.trim();
    const [items, locations, sums, settings] = await Promise.all([
      db.catalogItem.findMany({
        where: {
          trackInventory: true,
          deletedAt: null,
          ...(search
            ? { OR: [{ code: { contains: search, mode: 'insensitive' } }, { name: { contains: search, mode: 'insensitive' } }] }
            : {}),
        },
        select: { id: true, code: true, name: true, unit: true },
        orderBy: { code: 'asc' },
      }),
      this.viewedLocations(),
      db.stockMovement.groupBy({ by: ['itemId', 'locationId'], _sum: { quantity: true, valueCents: true } }),
      db.stockSetting.findMany(),
    ]);
    const rows = items.map((i) => this.toItem(i, locations, sums, settings));
    return q.low ? rows.filter((r) => r.low) : rows;
  }

  async get(itemId: string): Promise<StockItemDetailDto> {
    const db = this.prisma.db;
    const item = await db.catalogItem.findFirst({
      where: { id: itemId, trackInventory: true },
      select: { id: true, code: true, name: true, unit: true },
    });
    if (!item) throw new NotFoundException('This item is not tracked in stock');
    const [locations, sums, settings, movements] = await Promise.all([
      this.viewedLocations(),
      db.stockMovement.groupBy({ by: ['itemId', 'locationId'], where: { itemId }, _sum: { quantity: true, valueCents: true } }),
      db.stockSetting.findMany({ where: { itemId } }),
      db.stockMovement.findMany({
        where: { itemId },
        include: {
          location: { select: { code: true } },
          job: { select: { id: true, number: true } },
          count: { select: { id: true, number: true } },
          transfer: { select: { id: true, number: true, fromLocation: { select: { name: true } }, toLocation: { select: { name: true } } } },
          orderLine: { select: { order: { select: { id: true, number: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        take: MOVEMENT_PAGE + 1,
      }),
    ]);
    const users = await db.user.findMany({
      where: { id: { in: [...new Set(movements.map((m) => m.createdById))] } },
      select: { id: true, name: true },
    });
    return {
      ...this.toItem(item, locations, sums, settings),
      movements: movements.slice(0, MOVEMENT_PAGE).map(
        (m): StockMovementDto => ({
          id: m.id,
          createdAt: m.createdAt.toISOString(),
          locationCode: m.location.code,
          type: m.type,
          reason: (m.reason as StockReason | null) ?? null,
          label:
            m.type === 'JOB'
              ? Number(m.quantity) < 0
                ? 'Used on job'
                : 'Job reopened'
              : m.type === 'COUNT'
                ? 'Stock count'
                : m.type === 'TRANSFER' && m.transfer
                  ? Number(m.quantity) < 0
                    ? `Sent to ${m.transfer.toLocation.name}`
                    : `Received from ${m.transfer.fromLocation.name}`
                  : m.type === 'PURCHASE' && m.orderLine
                    ? `Delivered on PO #${m.orderLine.order.number}`
                    : (STOCK_REASONS[m.reason as StockReason]?.label ?? 'Adjustment'),
          quantity: toQty(toMilli(m.quantity)),
          valueCents: m.valueCents,
          note: m.note,
          job: m.job,
          count: m.count,
          transfer: m.transfer ? { id: m.transfer.id, number: m.transfer.number } : null,
          purchaseOrder: m.orderLine?.order ?? null,
          by: users.find((u) => u.id === m.createdById)?.name ?? null,
        }),
      ),
      moreMovements: movements.length > MOVEMENT_PAGE,
    };
  }

  async adjust(input: StockAdjustmentInput): Promise<StockItemDetailDto> {
    const auth = requireAuth();
    const locationId = input.locationId ?? auth.activeLocationId;
    if (!locationId) throw new BadRequestException('Choose the location whose stock changed');
    await this.prisma.db.$transaction(async (tx) => {
      const item = await tx.catalogItem.findFirst({ where: { id: input.itemId, trackInventory: true, deletedAt: null }, select: { id: true } });
      if (!item) throw new NotFoundException('This item is not tracked in stock');
      const movement = await this.post(tx, {
        locationId,
        itemId: input.itemId,
        type: 'ADJUSTMENT',
        quantityMilli: input.quantity,
        reason: input.reason,
        note: input.note ?? null,
        unitCostCents: input.unitCostCents,
      });
      await this.audit.record(tx, { entityType: 'StockMovement', entityId: movement.id, action: 'adjust', after: movement, locationId });
    });
    return this.get(input.itemId);
  }

  async setMinimum(itemId: string, input: StockSettingInput): Promise<StockItemDetailDto> {
    const auth = requireAuth();
    const locationId = input.locationId ?? auth.activeLocationId;
    if (!locationId) throw new BadRequestException('Choose the location for this low-stock level');
    await this.prisma.db.$transaction(async (tx) => {
      const item = await tx.catalogItem.findFirst({ where: { id: itemId, trackInventory: true, deletedAt: null }, select: { id: true } });
      if (!item) throw new NotFoundException('This item is not tracked in stock');
      const key = { locationId_itemId: { locationId, itemId } };
      const before = await tx.stockSetting.findUnique({ where: key });
      const after = await tx.stockSetting.upsert({
        where: key,
        create: { locationId, itemId, minQuantity: decimal(input.minQuantity) },
        update: { minQuantity: decimal(input.minQuantity) },
      });
      await this.audit.record(tx, { entityType: 'StockSetting', entityId: itemId, action: before ? 'update' : 'create', before, after, locationId });
    });
    return this.get(itemId);
  }

  /**
   * Make the ledger match the job: a completed (or invoiced/paid) job has used the stock
   * parts on its lines, any other job has used none. Posts only the difference, so it is
   * safe to call on every status change. Parts put back keep the value they left with.
   */
  async syncJob(tx: Tx, jobId: string): Promise<void> {
    const job = await tx.job.findFirst({
      where: { id: jobId },
      select: {
        id: true,
        number: true,
        status: true,
        locationId: true,
        lines: { select: { quantity: true, catalogItem: { select: { id: true, trackInventory: true, deletedAt: true } } } },
      },
    });
    if (!job) throw new NotFoundException('Job not found');
    const needed = new Map<string, number>();
    if (PARTS_USED.has(job.status)) {
      for (const l of job.lines) {
        if (!l.catalogItem?.trackInventory) continue;
        needed.set(l.catalogItem.id, (needed.get(l.catalogItem.id) ?? 0) + toMilli(l.quantity));
      }
    }
    const used = new Map<string, { milli: number; value: number }>();
    for (const m of await tx.stockMovement.findMany({ where: { jobId }, select: { itemId: true, quantity: true, valueCents: true } })) {
      const u = used.get(m.itemId) ?? { milli: 0, value: 0 };
      used.set(m.itemId, { milli: u.milli - toMilli(m.quantity), value: u.value - m.valueCents });
    }
    const itemIds = new Set([...needed.keys(), ...used.keys()]);
    const posted: { itemId: string; quantity: number; valueCents: number }[] = [];
    for (const itemId of [...itemIds].sort()) {
      const usedMilli = used.get(itemId)?.milli ?? 0;
      const usedValue = used.get(itemId)?.value ?? 0;
      const diff = (needed.get(itemId) ?? 0) - usedMilli; // > 0: take more out, < 0: put back
      if (diff === 0) continue;
      const m = await this.post(tx, {
        locationId: job.locationId,
        itemId,
        type: 'JOB',
        quantityMilli: -diff,
        jobId,
        note: `Job #${job.number}`,
        valueCents: diff < 0 && usedMilli > 0 ? mulDiv(usedValue, -diff, usedMilli) : undefined,
      });
      posted.push({ itemId, quantity: toQty(-diff), valueCents: m.valueCents });
    }
    if (posted.length) {
      await this.audit.record(tx, { entityType: 'Job', entityId: jobId, action: 'stock', after: { status: job.status, movements: posted }, locationId: job.locationId });
    }
  }

  /**
   * Bring one part at one location to a counted quantity by posting the difference.
   * Returns what the system had (thousandths) and the movement written, if there was a difference.
   */
  async postCount(tx: Tx, p: { locationId: string; itemId: string; countedMilli: number; countId: string; note: string }) {
    await this.lock(tx, p.locationId, p.itemId);
    const { onHand } = await this.level(tx, p.locationId, p.itemId);
    const diff = p.countedMilli - onHand;
    if (diff === 0) return { expectedMilli: onHand, movement: null };
    const movement = await this.post(tx, { locationId: p.locationId, itemId: p.itemId, type: 'COUNT', quantityMilli: diff, countId: p.countId, note: p.note });
    return { expectedMilli: onHand, movement };
  }

  /**
   * Move one part from one location to another: out at the sending location's cost, in at
   * exactly that value, so the business's total stock value does not change. Refuses to send
   * more than the sending location has. Returns the value moved.
   */
  async postTransfer(
    tx: Tx,
    p: { fromLocationId: string; fromName: string; toLocationId: string; itemId: string; code: string; quantityMilli: number; transferId: string; note: string },
  ): Promise<number> {
    // Both locks in a fixed order, so two transfers going opposite ways cannot deadlock.
    for (const loc of [p.fromLocationId, p.toLocationId].sort()) await this.lock(tx, loc, p.itemId);
    const { onHand } = await this.level(tx, p.fromLocationId, p.itemId);
    if (p.quantityMilli > onHand) {
      throw new BadRequestException(`Only ${toQty(Math.max(onHand, 0))} of ${p.code} in stock at ${p.fromName}. Count it first if that is wrong.`);
    }
    const base = { itemId: p.itemId, type: 'TRANSFER' as const, transferId: p.transferId, note: p.note };
    const out = await this.post(tx, { ...base, locationId: p.fromLocationId, quantityMilli: -p.quantityMilli });
    await this.post(tx, { ...base, locationId: p.toLocationId, quantityMilli: p.quantityMilli, valueCents: -out.valueCents });
    return -out.valueCents;
  }

  /** A delivery on a purchase order line: stock comes in at the cost paid, raising the average cost. */
  async postPurchase(tx: Tx, p: { locationId: string; itemId: string; quantityMilli: number; unitCostCents: number; orderLineId: string; note: string; at: Date }) {
    return this.post(tx, { ...p, type: 'PURCHASE' });
  }

  /** Raw SQL only for a transaction-scoped advisory lock: two movements for the same part and
   * location must not read the same on-hand figure. It touches no table, so needs no scoping. */
  private async lock(tx: Tx, locationId: string, itemId: string) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`${locationId}:${itemId}`}, 0))`;
  }

  private async level(tx: Tx, locationId: string, itemId: string) {
    const sum = await tx.stockMovement.aggregate({ where: { locationId, itemId }, _sum: { quantity: true, valueCents: true } });
    return { onHand: toMilli(sum._sum.quantity), value: sum._sum.valueCents ?? 0 };
  }

  /** Append one movement, valued at cost. Serialised per item and location so averages stay right. */
  private async post(tx: Tx, p: Post) {
    await this.lock(tx, p.locationId, p.itemId);
    const { onHand, value } = await this.level(tx, p.locationId, p.itemId);
    const q = p.quantityMilli;
    let valueCents: number;
    if (p.valueCents !== undefined) valueCents = p.valueCents;
    else if (q > 0 && p.unitCostCents !== undefined) valueCents = mulDiv(q, p.unitCostCents, 1000);
    else if (q > 0) valueCents = mulDiv(q, await this.unitCost(tx, p, onHand, value), 1000);
    else {
      const out = -q;
      if (onHand > 0 && out <= onHand) valueCents = -mulDiv(value, out, onHand);
      else {
        // Taking out more than is on hand: what is there at its value, the rest at the last known cost.
        const fromStock = onHand > 0 ? value : 0;
        const rest = out - Math.max(onHand, 0);
        valueCents = -(fromStock + mulDiv(rest, await this.unitCost(tx, p, 0, 0), 1000));
      }
    }
    return tx.stockMovement.create({
      data: {
        locationId: p.locationId,
        itemId: p.itemId,
        type: p.type,
        quantity: decimal(q),
        valueCents,
        reason: p.reason ?? null,
        note: p.note ?? null,
        jobId: p.jobId ?? null,
        countId: p.countId ?? null,
        transferId: p.transferId ?? null,
        orderLineId: p.orderLineId ?? null,
        ...(p.at ? { createdAt: p.at } : {}),
        createdById: requireAuth().actingUserId ?? requireAuth().userId,
      },
    });
  }

  /** Average cost of one unit: from what is on hand, else from the last stock that came in. */
  private async unitCost(tx: Tx, p: Post, onHand: number, value: number): Promise<number> {
    if (onHand > 0) return mulDiv(value, 1000, onHand);
    const last = await tx.stockMovement.findFirst({
      where: { locationId: p.locationId, itemId: p.itemId, quantity: { gt: 0 }, valueCents: { gt: 0 } },
      orderBy: { createdAt: 'desc' },
      select: { quantity: true, valueCents: true },
    });
    return last ? mulDiv(last.valueCents, 1000, toMilli(last.quantity)) : 0;
  }

  /** The location being viewed, or every location when viewing all. */
  private viewedLocations() {
    const auth = requireAuth();
    return this.prisma.db.location.findMany({
      where: auth.activeLocationId ? { id: auth.activeLocationId } : { deletedAt: null },
      select: { id: true, code: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  private toItem(
    i: { id: string; code: string; name: string; unit: string },
    locations: { id: string; code: string; name: string }[],
    sums: { itemId: string; locationId: string; _sum: { quantity: Prisma.Decimal | null; valueCents: number | null } }[],
    settings: { itemId: string; locationId: string; minQuantity: Prisma.Decimal }[],
  ): StockItemDto {
    const levels = locations.map((l): StockLevelDto => {
      const s = sums.find((x) => x.itemId === i.id && x.locationId === l.id);
      const onHand = toMilli(s?._sum.quantity);
      const min = toMilli(settings.find((x) => x.itemId === i.id && x.locationId === l.id)?.minQuantity);
      return {
        locationId: l.id,
        locationCode: l.code,
        locationName: l.name,
        onHand: toQty(onHand),
        minQuantity: toQty(min),
        valueCents: s?._sum.valueCents ?? 0,
        low: onHand < 0 || (min > 0 && onHand <= min),
      };
    });
    const onHandMilli = levels.reduce((t, l) => t + Math.round(l.onHand * 1000), 0);
    const valueCents = levels.reduce((t, l) => t + l.valueCents, 0);
    return {
      itemId: i.id,
      code: i.code,
      name: i.name,
      unit: i.unit,
      onHand: toQty(onHandMilli),
      valueCents,
      avgCostCents: onHandMilli > 0 ? mulDiv(valueCents, 1000, onHandMilli) : null,
      low: levels.some((l) => l.low),
      levels,
    };
  }
}
