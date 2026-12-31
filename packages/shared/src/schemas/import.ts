import { z } from 'zod';
import type { JobStatus } from '../enums';
import { uuid } from './common';

/**
 * Bringing in the history from the old system (Settings → Import, owner only).
 * URABLE: Urable's own Customers and Jobs exports, as they come.
 * TEMPLATE: our three-file template (docs/legacy-import.md).
 */
export const IMPORT_FORMATS = ['URABLE', 'TEMPLATE'] as const;
export type ImportFormat = (typeof IMPORT_FORMATS)[number];

/** Each uploaded file. The client's 2,000 Urable jobs are about 1 MB. */
export const IMPORT_MAX_FILE_BYTES = 20 * 1024 * 1024;

/** The form fields sent with the files (multipart, so every value arrives as text). */
export const legacyImportRequestSchema = z
  .object({
    format: z.enum(IMPORT_FORMATS),
    /** Urable doesn't say which shop a job belongs to: every job goes here. */
    locationId: uuid.optional(),
    /** "true" saves; anything else is a trial run that saves nothing. */
    commit: z
      .string()
      .optional()
      .transform((v) => v === 'true'),
  })
  .refine((r) => r.format !== 'URABLE' || !!r.locationId, { message: 'Choose the shop the jobs go to', path: ['locationId'] });
export type LegacyImportRequest = z.infer<typeof legacyImportRequestSchema>;

export interface LegacyImportResultDto {
  committed: boolean;
  /** Any error stops the import; nothing is saved. */
  errors: string[];
  /** What was fixed or left out; the import still goes ahead. */
  warnings: string[];
  counts: {
    customers: number;
    vehicles: number;
    jobs: number;
    jobsByStatus: Partial<Record<JobStatus, number>>;
    lines: number;
    notes: number;
    invoices: number;
    payments: number;
  };
  /** Total still owing on the invoices carried over. */
  owingCents: number;
  /** Urable only: customers folded into another with the same name. */
  mergedCustomers: number;
  /** Urable only: card numbers found in notes and removed. */
  cardsRemoved: number;
}
