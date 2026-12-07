import { z } from 'zod';
import { CUSTOMER_TYPES, type CustomerType, type InvoiceStatus, type JobStatus } from '../enums';
import { email, optionalText, postalCode, province, queryBool, uuid } from './common';

export const CUSTOMER_PAGE_SIZE = 50;

/** 17 characters, never I, O or Q (they look like 1 and 0). Spaces and dashes are dropped. */
export const vin = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, '').toUpperCase())
  .pipe(z.string().regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'A VIN has 17 letters and digits, without I, O or Q'));

const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

const customerFields = z.object({
  type: z.enum(CUSTOMER_TYPES),
  companyName: optionalText(150),
  firstName: optionalText(80),
  lastName: optionalText(80),
  email: z.preprocess(emptyToNull, email.nullable().optional()),
  phone: optionalText(30),
  altPhone: optionalText(30),
  addressLine1: optionalText(),
  addressLine2: optionalText(),
  city: optionalText(100),
  province: z.preprocess(emptyToNull, province.nullable().optional()),
  postalCode: z.preprocess(emptyToNull, postalCode.nullable().optional()),
  gstNumber: optionalText(30),
  taxExempt: z.boolean().optional(),
  taxExemptReason: optionalText(),
  priceTierId: uuid.nullable().optional(),
  /** null = due on receipt */
  paymentTermsDays: z.number().int().min(0).max(365).nullable().optional(),
  poRequired: z.boolean().optional(),
  notes: optionalText(2000),
});

export const customerCreateSchema = customerFields.superRefine((c, ctx) => {
  if (c.type === 'BUSINESS' && !c.companyName) {
    ctx.addIssue({ code: 'custom', path: ['companyName'], message: 'Enter the company name' });
  }
  if (c.type === 'RETAIL' && !c.firstName && !c.lastName) {
    ctx.addIssue({ code: 'custom', path: ['firstName'], message: 'Enter a first or last name' });
  }
});
export type CustomerCreateInput = z.infer<typeof customerCreateSchema>;

/** Name rules are re-checked by the API against the merged record. */
export const customerUpdateSchema = customerFields.partial();
export type CustomerUpdateInput = z.infer<typeof customerUpdateSchema>;

export const customerListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  type: z.enum(CUSTOMER_TYPES).optional(),
  includeDeleted: queryBool,
  cursor: z.coerce.number().int().min(0).default(0),
});
export type CustomerListQuery = z.infer<typeof customerListQuerySchema>;

/** The name shown everywhere: the company, or "First Last". */
export function customerDisplayName(c: {
  type: CustomerType;
  companyName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}): string {
  const person = [c.firstName, c.lastName].filter(Boolean).join(' ');
  return (c.type === 'BUSINESS' ? c.companyName || person : person || c.companyName) || 'Unnamed customer';
}

export const vehicleCreateSchema = z
  .object({
    year: z
      .number()
      .int()
      .min(1900)
      .max(new Date().getFullYear() + 2)
      .nullable()
      .optional(),
    make: optionalText(60),
    model: optionalText(60),
    trim: optionalText(60),
    vin: z.preprocess(emptyToNull, vin.nullable().optional()),
    licensePlate: z.preprocess(
      (v) => (typeof v === 'string' ? v.toUpperCase() : v),
      optionalText(15),
    ),
    colour: optionalText(40),
    notes: optionalText(1000),
  })
  .refine((v) => v.make || v.model || v.vin || v.licensePlate, {
    message: 'Enter at least a make, model, VIN or plate',
    path: ['make'],
  });
export type VehicleInput = z.infer<typeof vehicleCreateSchema>;

export interface VehicleDto {
  id: string;
  customerId: string;
  year: number | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  vin: string | null;
  licensePlate: string | null;
  colour: string | null;
  notes: string | null;
  deletedAt: string | null;
}

export function vehicleLabel(v: Pick<VehicleDto, 'year' | 'make' | 'model' | 'trim'>): string {
  return [v.year, v.make, v.model, v.trim].filter(Boolean).join(' ') || 'Vehicle';
}

export interface PriceTierOption {
  id: string;
  code: string;
  name: string;
  isDefault: boolean;
}

export interface CustomerSummaryDto {
  id: string;
  type: CustomerType;
  displayName: string;
  companyName: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  vehicleCount: number;
  deletedAt: string | null;
}

export interface CustomerDto extends CustomerSummaryDto {
  altPhone: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  province: string | null;
  postalCode: string | null;
  gstNumber: string | null;
  taxExempt: boolean;
  taxExemptReason: string | null;
  priceTierId: string | null;
  priceTier: PriceTierOption | null;
  paymentTermsDays: number | null;
  poRequired: boolean;
  notes: string | null;
  legacyRef: string | null;
  createdAt: string;
  updatedAt: string;
  vehicles: VehicleDto[];
}

export interface CustomerJobDto {
  id: string;
  number: number;
  status: JobStatus;
  locationId: string;
  locationName: string;
  title: string;
  vehicle: string | null;
  scheduledStart: string | null;
  createdAt: string;
  totalCents: number;
}

export interface CustomerInvoiceDto {
  id: string;
  number: number;
  status: InvoiceStatus;
  locationId: string;
  locationName: string;
  jobNumber: number;
  issueDate: string;
  dueDate: string;
  poNumber: string | null;
  totalCents: number;
  balanceCents: number;
}

/** Only covers the locations the current user can see. */
export interface CustomerHistoryDto {
  jobs: CustomerJobDto[];
  invoices: CustomerInvoiceDto[];
  jobCount: number;
  invoicedCents: number;
  paidCents: number;
  balanceCents: number;
}
