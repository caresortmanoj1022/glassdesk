import { z } from 'zod';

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
