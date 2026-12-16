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

export const STOCK_MOVEMENT_TYPE_LABELS = { ADJUSTMENT: 'Adjustment', JOB: 'Job' } as const;
export type StockMovementType = keyof typeof STOCK_MOVEMENT_TYPE_LABELS;

/** A quantity as thousandths (integer), from "2", "1.5" or 2. Signed when `signed`. */
const milli = (opts: { signed: boolean; allowZero: boolean }) =>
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
  /** Reason label, or "Used on job" / "Job reopened". */
  label: string;
  quantity: number;
  valueCents: number;
  note: string | null;
  job: { id: string; number: number } | null;
  by: string | null;
}

export interface StockItemDetailDto extends StockItemDto {
  movements: StockMovementDto[];
  /** More movements exist than were returned. */
  moreMovements: boolean;
}
