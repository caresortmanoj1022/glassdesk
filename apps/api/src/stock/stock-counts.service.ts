import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  StockCountCreateInput,
  StockCountDto,
  StockCountLineDto,
  StockCountLinesInput,
  StockCountListQuery,
  StockCountStatus,
  StockCountSummaryDto,
} from '@glassdesk/shared';
import type { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import type { Tx } from '../prisma/types';
import { SequencesService } from '../sequences/sequences.service';
import { StockService } from './stock.service';

const toMilli = (d: Prisma.Decimal | null | undefined) => (d ? Math.round(Number(d) * 1000) : 0);
const toQty = (milli: number) => milli / 1000;
const decimal = (milli: number) => (milli / 1000).toFixed(3);
/** Posting writes one movement per counted part; give big counts room. */
const POST_TIMEOUT_MS = 120_000;

const me = () => {
  const auth = requireAuth();
  return auth.actingUserId ?? auth.userId;
};

/**
 * A stock count: start one for a location, enter what is on the shelf part by part (over as
 * long as it takes), then post it. Posting compares each counted part with the system at that
 * moment and writes the difference to the ledger. Parts left uncounted are not changed.
 */
@Injectable()
export class StockCountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sequences: SequencesService,
    private readonly stock: StockService,
  ) {}

  async list(q: StockCountListQuery): Promise<StockCountSummaryDto[]> {
    const db = this.prisma.db;
    const counts = await db.stockCount.findMany({
      where: q.status ? { status: q.status } : {},
      include: { location: { select: { code: true, name: true } }, _count: { select: { lines: true } } },
      orderBy: { number: 'desc' },
      take: 100,
    });
    const counted = await db.stockCountLine.groupBy({
      by: ['countId'],
      where: { countId: { in: counts.map((c) => c.id) }, counted: { not: null } },
      _count: { _all: true },
    });
    const names = await this.names(counts.flatMap((c) => [c.createdById, c.postedById]));
    return counts.map((c) => this.summary(c, c._count.lines, counted.find((x) => x.countId === c.id)?._count._all ?? 0, names));
  }

  async get(id: string): Promise<StockCountDto> {
    const db = this.prisma.db;
    const count = await db.stockCount.findFirst({
      where: { id },
      include: {
        location: { select: { code: true, name: true } },
        lines: { include: { item: { select: { code: true, name: true, unit: true } } } },
      },
    });
    if (!count) throw new NotFoundException('Stock count not found');
    const open = count.status === 'OPEN';
    // While counting, compare with the system as it is now; once posted, with what it was then.
    const sums = open
      ? await db.stockMovement.groupBy({
          by: ['itemId'],
          where: { locationId: count.locationId, itemId: { in: count.lines.map((l) => l.itemId) } },
          _sum: { quantity: true, valueCents: true },
        })
      : [];
    const names = await this.names([count.createdById, count.postedById, ...count.lines.map((l) => l.countedById)]);
    const lines = count.lines
      .map((l): StockCountLineDto => {
        const counted = l.counted === null ? null : toMilli(l.counted);
        let expected: number | null;
        let difference: number | null;
        let valueCents: number | null;
        if (open) {
          const s = sums.find((x) => x.itemId === l.itemId);
          const onHand = toMilli(s?._sum.quantity);
          const value = s?._sum.valueCents ?? 0;
          expected = onHand;
          difference = counted === null ? null : counted - onHand;
          // An estimate at today's average cost; the ledger decides the exact value when posted.
          valueCents = difference === null ? null : difference === 0 ? 0 : onHand > 0 ? Math.round((difference * value) / onHand) : null;
        } else {
          expected = l.expected === null ? null : toMilli(l.expected);
          difference = l.difference === null ? null : toMilli(l.difference);
          valueCents = l.valueCents;
        }
        return {
          itemId: l.itemId,
          code: l.item.code,
          name: l.item.name,
          unit: l.item.unit,
          expected: expected === null ? null : toQty(expected),
          counted: counted === null ? null : toQty(counted),
          difference: difference === null ? null : toQty(difference),
          valueCents,
          countedBy: l.countedById ? (names.get(l.countedById) ?? null) : null,
          countedAt: l.countedAt?.toISOString() ?? null,
        };
      })
      .sort((a, b) => a.code.localeCompare(b.code));
    return { ...this.summary(count, lines.length, lines.filter((l) => l.counted !== null).length, names), lines };
  }

  async create(input: StockCountCreateInput): Promise<StockCountDto> {
    const auth = requireAuth();
    const locationId = input.locationId ?? auth.activeLocationId;
    if (!locationId) throw new BadRequestException('Choose the location to count');
    const id = await this.prisma.db.$transaction(async (tx) => {
      const location = await tx.location.findFirst({ where: { id: locationId, deletedAt: null }, select: { id: true } });
      if (!location) throw new BadRequestException('Choose the location to count');
      // One open count per location: two at once would post the same differences twice.
      await this.lock(tx, `stock-count-location:${locationId}`);
      const open = await tx.stockCount.findFirst({ where: { locationId, status: 'OPEN' }, select: { number: true } });
      if (open) throw new ConflictException(`Count #${open.number} is still open at this location. Post or cancel it first.`);
      const items = await tx.catalogItem.findMany({ where: { trackInventory: true, deletedAt: null }, select: { id: true } });
      if (items.length === 0) throw new BadRequestException('No parts are tracked in stock yet');
      const number = await this.sequences.next(tx, 'stock_count');
      const count = await tx.stockCount.create({ data: { number, locationId, note: input.note ?? null, createdById: me() } });
      await tx.stockCountLine.createMany({ data: items.map((i) => ({ countId: count.id, itemId: i.id })) });
      await this.audit.record(tx, {
        entityType: 'StockCount',
        entityId: count.id,
        action: 'create',
        after: { ...count, parts: items.length },
        locationId,
      });
      return count.id;
    });
    return this.get(id);
  }

  async saveLines(id: string, input: StockCountLinesInput): Promise<StockCountDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const count = await this.openCount(tx, id);
      const itemIds = [...new Set(input.lines.map((l) => l.itemId))];
      if (itemIds.length !== input.lines.length) throw new BadRequestException('A part is listed twice');
      const existing = await tx.stockCountLine.findMany({ where: { countId: id, itemId: { in: itemIds } } });
      if (existing.length !== itemIds.length) throw new BadRequestException('A part is not on this count');
      const before: { itemId: string; counted: number | null }[] = [];
      const after: { itemId: string; counted: number | null }[] = [];
      const now = new Date();
      for (const l of input.lines) {
        const old = existing.find((e) => e.itemId === l.itemId)!;
        const oldMilli = old.counted === null ? null : toMilli(old.counted);
        if (oldMilli === l.counted) continue;
        await tx.stockCountLine.updateMany({
          where: { countId: id, itemId: l.itemId },
          data:
            l.counted === null
              ? { counted: null, countedAt: null, countedById: null }
              : { counted: decimal(l.counted), countedAt: now, countedById: me() },
        });
        before.push({ itemId: l.itemId, counted: oldMilli === null ? null : toQty(oldMilli) });
        after.push({ itemId: l.itemId, counted: l.counted === null ? null : toQty(l.counted) });
      }
      if (after.length) {
        await tx.stockCount.update({ where: { id }, data: { updatedAt: now } });
        await this.audit.record(tx, { entityType: 'StockCount', entityId: id, action: 'count', before, after, locationId: count.locationId });
      }
    });
    return this.get(id);
  }

  async post(id: string): Promise<StockCountDto> {
    await this.prisma.db.$transaction(
      async (tx) => {
        const count = await this.openCount(tx, id);
        const lines = await tx.stockCountLine.findMany({ where: { countId: id, counted: { not: null } }, orderBy: { itemId: 'asc' } });
        if (lines.length === 0) throw new BadRequestException('Count at least one part before posting');
        const changes: { itemId: string; expected: number; counted: number; difference: number; valueCents: number }[] = [];
        for (const l of lines) {
          const countedMilli = toMilli(l.counted);
          const r = await this.stock.postCount(tx, {
            locationId: count.locationId,
            itemId: l.itemId,
            countedMilli,
            countId: id,
            note: `Count #${count.number}`,
          });
          const difference = countedMilli - r.expectedMilli;
          const valueCents = r.movement?.valueCents ?? 0;
          await tx.stockCountLine.updateMany({
            where: { countId: id, itemId: l.itemId },
            data: { expected: decimal(r.expectedMilli), difference: decimal(difference), valueCents },
          });
          if (difference !== 0) changes.push({ itemId: l.itemId, expected: toQty(r.expectedMilli), counted: toQty(countedMilli), difference: toQty(difference), valueCents });
        }
        const posted = await tx.stockCount.update({ where: { id }, data: { status: 'POSTED', postedAt: new Date(), postedById: me() } });
        await this.audit.record(tx, {
          entityType: 'StockCount',
          entityId: id,
          action: 'post',
          before: { status: count.status },
          after: { status: posted.status, counted: lines.length, changes },
          locationId: count.locationId,
        });
      },
      { timeout: POST_TIMEOUT_MS },
    );
    return this.get(id);
  }

  async cancel(id: string): Promise<StockCountDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const count = await this.openCount(tx, id);
      const after = await tx.stockCount.update({ where: { id }, data: { status: 'CANCELLED', cancelledAt: new Date(), cancelledById: me() } });
      await this.audit.record(tx, { entityType: 'StockCount', entityId: id, action: 'cancel', before: count, after, locationId: count.locationId });
    });
    return this.get(id);
  }

  /** The count, locked against other changes to it for the rest of the transaction; it must still be open. */
  private async openCount(tx: Tx, id: string) {
    await this.lock(tx, `stock-count:${id}`);
    const count = await tx.stockCount.findFirst({ where: { id } });
    if (!count) throw new NotFoundException('Stock count not found');
    if (count.status !== 'OPEN') throw new ConflictException(`Count #${count.number} is already ${count.status === 'POSTED' ? 'posted' : 'cancelled'}`);
    return count;
  }

  /** Raw SQL only for a transaction-scoped advisory lock; it touches no table, so needs no scoping. */
  private async lock(tx: Tx, key: string) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;
  }

  private async names(ids: (string | null)[]) {
    const unique = [...new Set(ids.filter((v): v is string => !!v))];
    const users = unique.length ? await this.prisma.db.user.findMany({ where: { id: { in: unique } }, select: { id: true, name: true } }) : [];
    return new Map(users.map((u) => [u.id, u.name]));
  }

  private summary(
    c: {
      id: string;
      number: number;
      locationId: string;
      location: { code: string; name: string };
      status: StockCountStatus;
      note: string | null;
      createdAt: Date;
      createdById: string;
      postedAt: Date | null;
      postedById: string | null;
      cancelledAt: Date | null;
    },
    lineCount: number,
    countedCount: number,
    names: Map<string, string>,
  ): StockCountSummaryDto {
    return {
      id: c.id,
      number: c.number,
      locationId: c.locationId,
      locationCode: c.location.code,
      locationName: c.location.name,
      status: c.status,
      note: c.note,
      createdAt: c.createdAt.toISOString(),
      createdBy: names.get(c.createdById) ?? null,
      postedAt: c.postedAt?.toISOString() ?? null,
      postedBy: c.postedById ? (names.get(c.postedById) ?? null) : null,
      cancelledAt: c.cancelledAt?.toISOString() ?? null,
      lineCount,
      countedCount,
    };
  }
}
