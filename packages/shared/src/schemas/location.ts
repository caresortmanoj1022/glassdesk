import { z } from 'zod';
import { APP_CONFIG } from '../config';
import { email, optionalText, postalCode, province, timezone, uuid } from './common';

/** "08:30", 24-hour. */
export const clockTime = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour time like 08:30');

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const locationCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2,10}$/, 'Use 2 to 10 letters or digits'),
  name: z.string().trim().min(1).max(100),
  timezone: timezone.default(APP_CONFIG.defaultTimezone),
  phone: optionalText(30),
  email: email.nullable().optional(),
  addressLine1: optionalText(),
  addressLine2: optionalText(),
  city: optionalText(100),
  province: province.default(APP_CONFIG.defaultProvince),
  postalCode: postalCode.nullable().optional(),
  defaultTaxRateId: uuid,
  /** Opening hours, shown on the calendar. */
  opensAt: clockTime.default('08:30'),
  closesAt: clockTime.default('17:00'),
  /** 0 = Sunday … 6 = Saturday. */
  openDays: z
    .array(z.number().int().min(0).max(6))
    .min(1, 'Pick at least one day')
    .transform((d) => [...new Set(d)].sort((a, b) => a - b))
    .default([0, 1, 2, 3, 4, 5, 6]),
  isActive: z.boolean().default(true),
});
export type LocationCreateInput = z.infer<typeof locationCreateSchema>;

// Fields left out stay as they are (optional() skips the create defaults).
export const locationUpdateSchema = locationCreateSchema.partial();
export type LocationUpdateInput = z.infer<typeof locationUpdateSchema>;

export interface LocationDto {
  id: string;
  code: string;
  name: string;
  timezone: string;
  phone: string | null;
  email: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  province: string;
  postalCode: string | null;
  defaultTaxRateId: string;
  opensAt: string;
  closesAt: string;
  openDays: number[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
