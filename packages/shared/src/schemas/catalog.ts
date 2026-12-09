import { z } from 'zod';
import { ITEM_KINDS, type ItemKind } from '../enums';
import { optionalText, queryBool, uuid } from './common';

/** Money entered as integer cents. The web form converts dollars with parseDollarsToCents. */
export const cents = z.number().int('Enter the amount in cents').min(0, 'Prices cannot be negative').max(100_000_000);

/** Codes and part numbers are stored upper-case without surrounding spaces. */
const itemCode = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, 'Enter a code or part number')
  .max(40)
  .regex(/^[A-Z0-9][A-Z0-9._/-]*$/, 'Use letters, digits, dots, dashes or slashes');

const tierCode = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, 'Enter a short code')
  .max(20)
  .regex(/^[A-Z0-9_-]+$/, 'Use letters, digits, dashes or underscores');

// ───────────── Price levels

export const priceTierCreateSchema = z.object({
  code: tierCode,
  name: z.string().trim().min(1, 'Enter a name').max(60),
  isDefault: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});
export type PriceTierCreateInput = z.infer<typeof priceTierCreateSchema>;
export const priceTierUpdateSchema = priceTierCreateSchema.partial();
export type PriceTierUpdateInput = z.infer<typeof priceTierUpdateSchema>;

export interface PriceTierDto {
  id: string;
  code: string;
  name: string;
  isDefault: boolean;
  sortOrder: number;
  customerCount: number;
  deletedAt: string | null;
}

// ───────────── Tax rates

/** 500 = 5.00 %. */
export const rateBps = z.number().int().min(0, 'Rates cannot be negative').max(10_000, 'A rate cannot exceed 100%');

export const taxRateCreateSchema = z.object({
  code: tierCode,
  name: z.string().trim().min(1, 'Enter a name').max(60),
  rateBps,
  isActive: z.boolean().optional(),
});
export type TaxRateCreateInput = z.infer<typeof taxRateCreateSchema>;
export const taxRateUpdateSchema = taxRateCreateSchema.partial();
export type TaxRateUpdateInput = z.infer<typeof taxRateUpdateSchema>;

export interface TaxRateDto {
  id: string;
  code: string;
  name: string;
  rateBps: number;
  isActive: boolean;
  locationCount: number;
}

// ───────────── Disclaimers (printed on invoices)

export const disclaimerCreateSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(80),
  body: z.string().trim().min(1, 'Enter the text').max(4000),
});
export type DisclaimerCreateInput = z.infer<typeof disclaimerCreateSchema>;
export const disclaimerUpdateSchema = disclaimerCreateSchema.partial();
export type DisclaimerUpdateInput = z.infer<typeof disclaimerUpdateSchema>;

export interface DisclaimerDto {
  id: string;
  name: string;
  body: string;
  itemCount: number;
  isBusinessDefault: boolean;
  deletedAt: string | null;
}

// ───────────── Catalogue items (services and parts)

/** One per price level. A missing level uses the item's default price. */
export const tierPriceSchema = z.object({ priceTierId: uuid, priceCents: cents });

const itemFields = z.object({
  kind: z.enum(ITEM_KINDS),
  code: itemCode,
  name: z.string().trim().min(1, 'Enter a name').max(150),
  description: optionalText(2000),
  unit: z.string().trim().min(1).max(20).optional(),
  defaultPriceCents: cents,
  taxable: z.boolean().optional(),
  trackInventory: z.boolean().optional(),
  disclaimerId: uuid.nullable().optional(),
  isActive: z.boolean().optional(),
  /** Replaces every price-level override when given. */
  prices: z
    .array(tierPriceSchema)
    .max(50)
    .refine((p) => new Set(p.map((x) => x.priceTierId)).size === p.length, 'Each price level can appear once')
    .optional(),
});

export const catalogItemCreateSchema = itemFields;
export type CatalogItemCreateInput = z.infer<typeof catalogItemCreateSchema>;
export const catalogItemUpdateSchema = itemFields.partial();
export type CatalogItemUpdateInput = z.infer<typeof catalogItemUpdateSchema>;

export const CATALOG_PAGE_SIZE = 100;

export const catalogListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  kind: z.enum(ITEM_KINDS).optional(),
  /** Inactive items are hidden from job pickers but stay on the price list. */
  activeOnly: queryBool,
  includeDeleted: queryBool,
  cursor: z.coerce.number().int().min(0).default(0),
});
export type CatalogListQuery = z.infer<typeof catalogListQuerySchema>;

export interface TierPriceDto {
  priceTierId: string;
  priceCents: number;
}

export interface CatalogItemDto {
  id: string;
  kind: ItemKind;
  code: string;
  name: string;
  description: string | null;
  unit: string;
  defaultPriceCents: number;
  taxable: boolean;
  trackInventory: boolean;
  disclaimerId: string | null;
  isActive: boolean;
  prices: TierPriceDto[];
  deletedAt: string | null;
}

/** Price for a price level: its override, or the item's default price. */
export function priceForTier(item: Pick<CatalogItemDto, 'defaultPriceCents' | 'prices'>, priceTierId: string | null | undefined): number {
  if (!priceTierId) return item.defaultPriceCents;
  return item.prices.find((p) => p.priceTierId === priceTierId)?.priceCents ?? item.defaultPriceCents;
}

export const ITEM_KIND_LABELS: Record<ItemKind, string> = { SERVICE: 'Service', PART: 'Part' };
