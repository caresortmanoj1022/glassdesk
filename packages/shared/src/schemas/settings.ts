import { z } from 'zod';
import { email, optionalText, postalCode, province, timezone } from './common';

export const businessSettingsUpdateSchema = z
  .object({
    legalName: z.string().trim().min(1).max(200),
    displayName: z.string().trim().min(1).max(200),
    /** Shop's own GST registration, e.g. "123456789 RT0001". */
    gstNumber: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^\d{9} ?RT ?\d{4}$/, 'Enter a GST number like 123456789 RT0001')
      .nullable(),
    phone: optionalText(30),
    email: email.nullable(),
    addressLine1: optionalText(),
    addressLine2: optionalText(),
    city: optionalText(100),
    province,
    postalCode: postalCode.nullable(),
    timezone,
    defaultPaymentTermsDays: z.number().int().min(0).max(365),
  })
  .partial();
export type BusinessSettingsUpdateInput = z.infer<typeof businessSettingsUpdateSchema>;

export interface BusinessSettingsDto {
  legalName: string;
  displayName: string;
  gstNumber: string | null;
  phone: string | null;
  email: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  province: string;
  postalCode: string | null;
  currency: string;
  timezone: string;
  defaultPaymentTermsDays: number;
}
