import { z } from 'zod';
import { isoDaySchema } from './export';

/**
 * QuickBooks Online (Canada).
 * ONE_COMPANY: one QuickBooks company for the whole business; each record is tagged with
 *   its shop's QuickBooks Location (needs Location tracking, QuickBooks Plus or Advanced).
 * PER_LOCATION: each shop connects its own QuickBooks company.
 */
export const QUICKBOOKS_MODES = ['ONE_COMPANY', 'PER_LOCATION'] as const;
export type QuickBooksMode = (typeof QUICKBOOKS_MODES)[number];

export const QUICKBOOKS_MODE_LABELS: Record<QuickBooksMode, string> = {
  ONE_COMPANY: 'One QuickBooks company for all shops',
  PER_LOCATION: 'A separate QuickBooks company for each shop',
};

export const QUICKBOOKS_CONNECTION_STATUSES = ['CONNECTED', 'NEEDS_RECONNECT'] as const;
export type QuickBooksConnectionStatus = (typeof QUICKBOOKS_CONNECTION_STATUSES)[number];

export type QuickBooksEnvironment = 'sandbox' | 'production';

export const quickBooksModeUpdateSchema = z.object({ mode: z.enum(QUICKBOOKS_MODES) });
export type QuickBooksModeUpdateInput = z.infer<typeof quickBooksModeUpdateSchema>;

/** Start connecting: no location in ONE_COMPANY mode, the shop's id in PER_LOCATION mode. */
export const quickBooksConnectSchema = z.object({ locationId: z.string().uuid().nullable().default(null) });
export type QuickBooksConnectInput = z.infer<typeof quickBooksConnectSchema>;

/** Which QuickBooks Location a shop's records are tagged with (ONE_COMPANY mode). null = none. */
export const quickBooksLocationMapSchema = z.object({
  quickbooksLocationId: z.string().trim().min(1).max(40).nullable(),
});
export type QuickBooksLocationMapInput = z.infer<typeof quickBooksLocationMapSchema>;

export interface QuickBooksConnectionDto {
  id: string;
  /** null = the whole business (ONE_COMPANY). */
  locationId: string | null;
  realmId: string;
  companyName: string | null;
  environment: QuickBooksEnvironment;
  status: QuickBooksConnectionStatus;
  /** Why it needs reconnecting, in plain words. */
  lastError: string | null;
  connectedAt: string;
  connectedByName: string | null;
}

export interface QuickBooksShopDto {
  id: string;
  code: string;
  name: string;
  /** QuickBooks Location (called Department in its API) this shop's records carry. */
  quickbooksLocationId: string | null;
  quickbooksLocationName: string | null;
}

export interface QuickBooksStatusDto {
  /** The server has QuickBooks app keys. Without them nothing can connect. */
  configured: boolean;
  environment: QuickBooksEnvironment;
  mode: QuickBooksMode;
  walkIns: QuickBooksWalkIns;
  /** Invoices and payments dated before this day (YYYY-MM-DD) are not sent. null = not connected yet. */
  startDate: string | null;
  /** Waiting to be sent, and failed (needs a look). */
  pending: number;
  failed: number;
  connections: QuickBooksConnectionDto[];
  shops: QuickBooksShopDto[];
}

/** A Location set up inside QuickBooks. */
export interface QuickBooksLocationOptionDto {
  id: string;
  name: string;
}

export interface QuickBooksConnectStartDto {
  /** Intuit's sign-in page; the browser goes there and comes back to the callback. */
  url: string;
}

/** Codes the callback puts in ?error= when it sends the browser back to the settings page. */
export const QUICKBOOKS_CALLBACK_ERRORS = {
  denied: 'QuickBooks access was not allowed.',
  expired: 'The connection took too long or was started in another window. Try again.',
  in_use: 'That QuickBooks company is already connected to another shop.',
  mode: 'The QuickBooks setting changed while connecting. Try again.',
  failed: 'QuickBooks did not accept the connection. Try again in a minute.',
} as const;
export type QuickBooksCallbackError = keyof typeof QUICKBOOKS_CALLBACK_ERRORS;

// ───────── Sending records

/** Retail customers in QuickBooks: each its own customer, or all under one "Walk-in customers". */
export const QUICKBOOKS_WALK_INS = ['EACH', 'GROUPED'] as const;
export type QuickBooksWalkIns = (typeof QUICKBOOKS_WALK_INS)[number];

export const QUICKBOOKS_WALK_IN_LABELS: Record<QuickBooksWalkIns, string> = {
  EACH: 'Each walk-in customer as their own QuickBooks customer',
  GROUPED: 'All walk-in sales under one customer, "Walk-in customers"',
};

/** The name of the one QuickBooks customer all walk-ins go to when grouped. */
export const QUICKBOOKS_WALK_IN_NAME = 'Walk-in customers';

export const quickBooksPreferencesSchema = z
  .object({
    walkIns: z.enum(QUICKBOOKS_WALK_INS),
    /** Nothing dated before this day is sent. */
    startDate: isoDaySchema,
  })
  .partial();
export type QuickBooksPreferencesInput = z.infer<typeof quickBooksPreferencesSchema>;

export const QUICKBOOKS_SYNC_STATUSES = ['PENDING', 'SENT', 'FAILED', 'SKIPPED'] as const;
export type QuickBooksSyncStatus = (typeof QUICKBOOKS_SYNC_STATUSES)[number];

export const QUICKBOOKS_SYNC_STATUS_LABELS: Record<QuickBooksSyncStatus, string> = {
  PENDING: 'Waiting',
  SENT: 'Sent',
  FAILED: 'Failed',
  SKIPPED: 'Not sent',
};

export const quickBooksSyncQuerySchema = z.object({
  status: z.enum(QUICKBOOKS_SYNC_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  /** Sync log id to continue after (newest first). */
  cursor: z.string().uuid().optional(),
});
export type QuickBooksSyncQuery = z.infer<typeof quickBooksSyncQuerySchema>;

export interface QuickBooksSyncDto {
  id: string;
  entityType: string;
  entityId: string;
  /** "Invoice #57 · Riverbend Truck Centre" */
  label: string;
  /** send | void */
  action: string;
  status: QuickBooksSyncStatus;
  attempts: number;
  /** QuickBooks' own words when it refused. */
  lastError: string | null;
  /** Sent, but worth a look. */
  warning: string | null;
  locationId: string | null;
  createdAt: string;
  sentAt: string | null;
  /** The record in this app. */
  link: string | null;
}

export interface QuickBooksSyncPageDto {
  items: QuickBooksSyncDto[];
  nextCursor: string | null;
}
