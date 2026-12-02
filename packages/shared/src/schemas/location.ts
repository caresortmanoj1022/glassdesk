import { z } from 'zod';
import { APP_CONFIG } from '../config';
import { email, optionalText, postalCode, province, timezone, uuid } from './common';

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
  isActive: z.boolean().default(true),
});
export type LocationCreateInput = z.infer<typeof locationCreateSchema>;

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
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
