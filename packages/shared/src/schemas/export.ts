import { z } from 'zod';

const day = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Use a date like 2026-12-31');

/** Optional date range for an export, in the business's calendar. Both ends included. */
export const exportQuerySchema = z
  .object({ from: day.optional(), to: day.optional() })
  .refine((v) => !v.from || !v.to || v.from <= v.to, { path: ['to'], message: 'The end date is before the start date' });
export type ExportQuery = z.infer<typeof exportQuerySchema>;

export const EXPORT_KINDS = ['customers', 'jobs', 'payments'] as const;
export type ExportKind = (typeof EXPORT_KINDS)[number];
