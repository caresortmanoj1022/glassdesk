import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { StockTransferDto, StockTransferInput } from '@glassdesk/shared';
import type { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { SequencesService } from '../sequences/sequences.service';
import { StockService } from './stock.service';

const toQty = (d: Prisma.Decimal) => Math.round(Number(d) * 1000) / 1000;
const decimal = (milli: number) => (milli / 1000).toFixed(3);
/** Each part is two movements; give big transfers room. */
const TIMEOUT_MS = 60_000;

const include = {
  fromLocation: { select: { id: true, code: true, name: true } },
  toLocation: { select: { id: true, code: true, name: true } },
  lines: { include: { item: { select: { code: true, name: true, unit: true } } } },
} satisfies Prisma.StockTransferInclude;
type Row = Prisma.StockTransferGetPayload<{ include: typeof include }>;

/**
 * Moving stock between locations in one step: it leaves one shop and arrives at the other at the
 * same cost. Transfers are never edited; a mistake is put right with a transfer back.
 */
@Injectable()
export class StockTransfersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sequences: SequencesService,
    private readonly stock: StockService,
  ) {}

  async list(): Promise<StockTransferDto[]> {
    const rows = await this.prisma.db.stockTransfer.findMany({ include, orderBy: { number: 'desc' }, take: 100 });
    const names = await this.names(rows.map((r) => r.createdById));
    return rows.map((r) => this.toDto(r, names));
  }

  async get(id: string): Promise<StockTransferDto> {
    const row = await this.prisma.db.stockTransfer.findFirst({ where: { id }, include });
    if (!row) throw new NotFoundException('Transfer not found');
    return this.toDto(row, await this.names([row.createdById]));
  }

  async create(input: StockTransferInput): Promise<StockTransferDto> {
    const auth = requireAuth();
    const id = await this.prisma.db.$transaction(
      async (tx) => {
        // Both locations must be ones this user is working in right now.
        const locations = await tx.location.findMany({
          where: { id: { in: [input.fromLocationId, input.toLocationId] }, deletedAt: null },
          select: { id: true, name: true },
        });
        if (locations.length !== 2) {
          throw new BadRequestException('To move stock between locations, switch to “All locations” first');
        }
        const from = locations.find((l) => l.id === input.fromLocationId)!;
        const items = await tx.catalogItem.findMany({
          where: { id: { in: input.lines.map((l) => l.itemId) }, trackInventory: true, deletedAt: null },
          select: { id: true, code: true },
        });
        if (items.length !== input.lines.length) throw new BadRequestException('A part on this transfer is not tracked in stock');

        const number = await this.sequences.next(tx, 'stock_transfer');
        const transfer = await tx.stockTransfer.create({
          data: { number, fromLocationId: input.fromLocationId, toLocationId: input.toLocationId, note: input.note ?? null, createdById: auth.actingUserId ?? auth.userId },
        });
        const lines: { itemId: string; quantity: string; valueCents: number }[] = [];
        for (const l of [...input.lines].sort((a, b) => a.itemId.localeCompare(b.itemId))) {
          const valueCents = await this.stock.postTransfer(tx, {
            fromLocationId: input.fromLocationId,
            fromName: from.name,
            toLocationId: input.toLocationId,
            itemId: l.itemId,
            code: items.find((i) => i.id === l.itemId)!.code,
            quantityMilli: l.quantity,
            transferId: transfer.id,
            note: `Transfer #${number}`,
          });
          lines.push({ itemId: l.itemId, quantity: decimal(l.quantity), valueCents });
        }
        await tx.stockTransferLine.createMany({ data: lines.map((l) => ({ ...l, transferId: transfer.id })) });
        // One entry per location, so each shop's activity log shows stock leaving or arriving.
        for (const locationId of [input.fromLocationId, input.toLocationId]) {
          await this.audit.record(tx, { entityType: 'StockTransfer', entityId: transfer.id, action: 'create', after: { ...transfer, lines }, locationId });
        }
        return transfer.id;
      },
      { timeout: TIMEOUT_MS },
    );
    return this.get(id);
  }

  private async names(ids: string[]) {
    const users = await this.prisma.db.user.findMany({ where: { id: { in: [...new Set(ids)] } }, select: { id: true, name: true } });
    return new Map(users.map((u) => [u.id, u.name]));
  }

  private toDto(r: Row, names: Map<string, string>): StockTransferDto {
    const lines = r.lines
      .map((l) => ({ itemId: l.itemId, code: l.item.code, name: l.item.name, unit: l.item.unit, quantity: toQty(l.quantity), valueCents: l.valueCents }))
      .sort((a, b) => a.code.localeCompare(b.code));
    return {
      id: r.id,
      number: r.number,
      from: r.fromLocation,
      to: r.toLocation,
      note: r.note,
      createdAt: r.createdAt.toISOString(),
      createdBy: names.get(r.createdById) ?? null,
      valueCents: lines.reduce((t, l) => t + l.valueCents, 0),
      lines,
    };
  }
}
