import { z } from 'zod';

export const uuid = z.string().uuid();
export const optionalText = (max = 200) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

/** Query-string boolean: "true" | "false". */
export const queryBool = z
  .enum(['true', 'false'])
  .optional()
  .transform((v) => v === 'true');

export const email = z.string().trim().toLowerCase().email().max(254);

/** Canadian postal code, normalised to "A1A 1A1". */
export const postalCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/, 'Enter a postal code like T9E 7N5')
  .transform((v) => (v.length === 6 ? `${v.slice(0, 3)} ${v.slice(3)}` : v));

export const province = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^(AB|BC|MB|NB|NL|NS|NT|NU|ON|PE|QC|SK|YT)$/, 'Enter a province code like AB');

export const timezone = z
  .string()
  .trim()
  .refine((tz) => {
    try {
      new Intl.DateTimeFormat('en-CA', { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, 'Unknown timezone');

export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}
