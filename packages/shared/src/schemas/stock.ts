import { z } from 'zod';
import { quantityToMilli } from '../money';
import { optionalText, queryBool, uuid } from './common';

/**
 * Why stock was changed by hand. `in` reasons add stock, `out` reasons take it away,
 * a correction can go either way. Received stock needs its cost (for the stock value).
 */
export const STOCK_REASONS = {
  RECEIVED: { label: 'Received', direction: 'in' },
  OPENING: { label: 'Opening stock', direction: 'in' },
  RETURNED_BY_CUSTOMER: { label: 'Returned unused', direction: 'in' },
  DAMAGED: { label: 'Damaged or broken', direction: 'out' },
  RETURNED_TO_SUPPLIER: { label: 'Returned to supplier', direction: 'out' },
  CORRECTION: { label: 'Correction', direction: 'either' },
} as const satisfies Record<string, { label: string; direction: 'in' | 'out' | 'either' }>;
export type StockReason = keyof typeof STOCK_REASONS;
export const STOCK_REASON_KEYS = Object.keys(STOCK_REASONS) as StockReason[];
/** Reasons where the cost paid is asked for. Others in-movements use the current average cost. */
export const STOCK_REASONS_WITH_COST: readonly StockReason[] = ['RECEIVED', 'OPENING'];

export const STOCK_MOVEMENT_TYPE_LABELS = { ADJUSTMENT: 'Adjustment', JOB: 'Job', COUNT: 'Stock count', TRANSFER: 'Transfer', PURCHASE: 'Purchase order' } as const;
export const STOCK_MOVEMENT_TYPES = Object.keys(STOCK_MOVEMENT_TYPE_LABELS) as StockMovementType[];
export type StockMovementType = keyof typeof STOCK_MOVEMENT_TYPE_LABELS;

/** A quantity as thousandths (integer), from "2", "1.5" or 2. Signed when `signed`. */
export const milli = (opts: { signed: boolean; allowZero: boolean }) =>
  z.union([z.string(), z.number()]).transform((v, ctx) => {
    let m: number;
    try {
      m = quantityToMilli(String(v).trim());
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a number with up to 3 decimals' });
      return z.NEVER;
    }
    if ((!opts.signed && m < 0) || (!opts.allowZero && m === 0) || Math.abs(m) > 100_000_000) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: opts.allowZero ? 'Enter 0 or more' : 'Enter a quantity other than 0' });
      return z.NEVER;
    }
    return m;
  });

export const stockAdjustmentSchema = z
  .object({
    itemId: uuid,
    /** Needed when viewing all locations; otherwise the location being viewed. */
    locationId: uuid.optional(),
    reason: z.enum(STOCK_REASON_KEYS as [StockReason, ...StockReason[]]),
    /** "2", "-1.5" or 2. Parsed to signed thousandths: positive adds stock, negative removes it. */
    quantity: milli({ signed: true, allowZero: false }),
    /** Cost of one unit, for stock coming in. */
    unitCostCents: z.number().int().min(0).max(100_000_000).optional(),
    note: optionalText(500),
  })
  .superRefine((v, ctx) => {
    const dir = STOCK_REASONS[v.reason].direction;
    if ((dir === 'in' && v.quantity < 0) || (dir === 'out' && v.quantity > 0)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['quantity'], message: `"${STOCK_REASONS[v.reason].label}" ${dir === 'in' ? 'adds' : 'removes'} stock` });
    }
    if (STOCK_REASONS_WITH_COST.includes(v.reason) && v.unitCostCents === undefined) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['unitCostCents'], message: 'Enter the cost of one unit' });
    }
  });
export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;

export const stockSettingSchema = z.object({
  locationId: uuid.optional(),
  /** Parsed to thousandths. */
  minQuantity: milli({ signed: false, allowZero: true }),
});
export type StockSettingInput = z.infer<typeof stockSettingSchema>;

export const stockListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  /** Only parts at or below their low-stock level somewhere. */
  low: queryBool,
});
export type StockListQuery = z.infer<typeof stockListQuerySchema>;

export interface StockLevelDto {
  locationId: string;
  locationCode: string;
  locationName: string;
  onHand: number;
  minQuantity: number;
  valueCents: number;
  /** At or below the low-stock level (only when one is set), or below zero. */
  low: boolean;
}

export interface StockItemDto {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  onHand: number;
  valueCents: number;
  /** Average cost of one unit across the levels shown, or null with nothing in stock. */
  avgCostCents: number | null;
  low: boolean;
  /** One per location being viewed. */
  levels: StockLevelDto[];
}

export interface StockMovementDto {
  id: string;
  createdAt: string;
  locationCode: string;
  type: StockMovementType;
  reason: StockReason | null;
  /** Reason label, or "Used on job", "Job reopened", "Stock count", "Sent to Leduc", "Received from Nisku", "Delivered by supplier". */
  label: string;
  quantity: number;
  valueCents: number;
  note: string | null;
  job: { id: string; number: number } | null;
  /** The stock count that found this difference. */
  count: { id: string; number: number } | null;
  /** The transfer that moved this stock. */
  transfer: { id: string; number: number } | null;
  /** The purchase order this stock was delivered on. */
  purchaseOrder: { id: string; number: number } | null;
  by: string | null;
}

export interface StockItemDetailDto extends StockItemDto {
  movements: StockMovementDto[];
  /** More movements exist than were returned. */
  moreMovements: boolean;
}

// ───────── Stock counts

export const STOCK_COUNT_STATUSES = ['OPEN', 'POSTED', 'CANCELLED'] as const;
export type StockCountStatus = (typeof STOCK_COUNT_STATUSES)[number];
export const STOCK_COUNT_STATUS_LABELS: Record<StockCountStatus, string> = {
  OPEN: 'Counting',
  POSTED: 'Posted',
  CANCELLED: 'Cancelled',
};

export const stockCountCreateSchema = z.object({
  /** Needed when viewing all locations; otherwise the location being viewed. */
  locationId: uuid.optional(),
  note: optionalText(500),
});
export type StockCountCreateInput = z.infer<typeof stockCountCreateSchema>;

export const stockCountLinesSchema = z.object({
  lines: z
    .array(
      z.object({
        itemId: uuid,
        /** What is on the shelf, parsed to thousandths. Null or "" clears the count. */
        counted: z.union([z.literal(''), z.null()]).transform(() => null).or(milli({ signed: false, allowZero: true })),
      }),
    )
    .min(1)
    .max(500),
});
export type StockCountLinesInput = z.infer<typeof stockCountLinesSchema>;

export const stockCountListQuerySchema = z.object({
  status: z.enum(STOCK_COUNT_STATUSES).optional(),
});
export type StockCountListQuery = z.infer<typeof stockCountListQuerySchema>;

export interface StockCountSummaryDto {
  id: string;
  number: number;
  locationId: string;
  locationCode: string;
  locationName: string;
  status: StockCountStatus;
  note: string | null;
  createdAt: string;
  createdBy: string | null;
  postedAt: string | null;
  postedBy: string | null;
  cancelledAt: string | null;
  /** Parts on the count, and how many have been counted. */
  lineCount: number;
  countedCount: number;
}

export interface StockCountLineDto {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  /** In the system: live while counting, as it was when posted afterwards (null if not counted). */
  expected: number | null;
  /** Null until counted. */
  counted: number | null;
  /** counted − expected, or null until counted. */
  difference: number | null;
  /** Value of the difference at cost: an estimate while counting, the ledger value once posted. */
  valueCents: number | null;
  countedBy: string | null;
  countedAt: string | null;
}

export interface StockCountDto extends StockCountSummaryDto {
  lines: StockCountLineDto[];
}

// ───────── Transfers between locations

export const stockTransferSchema = z
  .object({
    fromLocationId: uuid,
    toLocationId: uuid,
    lines: z
      .array(z.object({ itemId: uuid, quantity: milli({ signed: false, allowZero: false }) }))
      .min(1, 'Add at least one part')
      .max(100),
    note: optionalText(500),
  })
  .superRefine((v, ctx) => {
    if (v.fromLocationId === v.toLocationId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['toLocationId'], message: 'Choose two different locations' });
    }
    if (new Set(v.lines.map((l) => l.itemId)).size !== v.lines.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['lines'], message: 'A part is listed twice' });
    }
  });
export type StockTransferInput = z.infer<typeof stockTransferSchema>;

export interface StockTransferLineDto {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  valueCents: number;
}

export interface StockTransferDto {
  id: string;
  number: number;
  from: { id: string; code: string; name: string };
  to: { id: string; code: string; name: string };
  note: string | null;
  createdAt: string;
  createdBy: string | null;
  valueCents: number;
  lines: StockTransferLineDto[];
}
