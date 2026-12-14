import { z } from 'zod';
import { INVOICE_STATUSES, type InvoiceStatus, type ItemKind } from '../enums';
import { optionalText, queryBool, uuid } from './common';
import type { InvoicePaymentDto } from './payment';

export const INVOICE_PAGE_SIZE = 50;

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  ISSUED: 'Unpaid',
  PARTIALLY_PAID: 'Part paid',
  PAID: 'Paid',
  VOID: 'Void',
};

// ───────────── Requests

/** Invoice a completed job. Everything else is copied from the job and customer. */
export const invoiceCreateSchema = z.object({
  /** Printed on the invoice, e.g. "Thank you for your business". */
  notes: optionalText(1000),
});
export type InvoiceCreateInput = z.infer<typeof invoiceCreateSchema>;

/** Invoices are never deleted. A mistake is voided with a reason and the job can be invoiced again. */
export const invoiceVoidSchema = z.object({
  reason: z.string().trim().min(3, 'Say why the invoice is being voided').max(500),
});
export type InvoiceVoidInput = z.infer<typeof invoiceVoidSchema>;

export const invoiceListQuerySchema = z.object({
  /** Invoice number, PO number or customer name. */
  q: z.string().trim().max(100).optional(),
  /** Comma-separated, e.g. "ISSUED,PARTIALLY_PAID". */
  status: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').filter(Boolean) : []))
    .pipe(z.array(z.enum(INVOICE_STATUSES))),
  customerId: uuid.optional(),
  /** Only invoices past their due date with money owing. */
  overdue: queryBool,
  cursor: z.coerce.number().int().min(0).default(0),
});
export type InvoiceListQuery = z.infer<typeof invoiceListQuerySchema>;

// ───────────── Responses

export interface InvoiceSummaryDto {
  id: string;
  number: number;
  status: InvoiceStatus;
  locationId: string;
  locationCode: string;
  jobId: string;
  jobNumber: number;
  customerId: string;
  billToName: string;
  poNumber: string | null;
  /** YYYY-MM-DD in the location's calendar. */
  issueDate: string;
  dueDate: string;
  totalCents: number;
  amountPaidCents: number;
  balanceCents: number;
  overdue: boolean;
}

export interface InvoiceLineDto {
  id: string;
  sortOrder: number;
  kind: ItemKind;
  code: string | null;
  description: string;
  quantity: string;
  unitPriceCents: number;
  taxable: boolean;
  taxCode: string | null;
  taxRateBps: number;
  lineSubtotalCents: number;
  lineTaxCents: number;
  lineTotalCents: number;
}

/** Who the invoice is from: the business, and the location that did the work. */
export interface InvoiceIssuerDto {
  businessName: string;
  locationName: string;
  addressLines: string[];
  phone: string | null;
  email: string | null;
}

export interface InvoiceDto extends InvoiceSummaryDto {
  issuer: InvoiceIssuerDto;
  customerGstNumber: string | null;
  businessGstNumber: string | null;
  billToAddress: string | null;
  billToEmail: string | null;
  vehicleDescription: string | null;
  vin: string | null;
  disclaimerText: string | null;
  notes: string | null;
  subtotalCents: number;
  taxCents: number;
  /** Tax per rate, for the totals box, e.g. GST 5%. */
  taxBreakdown: { taxCode: string | null; taxRateBps: number; taxCents: number }[];
  lines: InvoiceLineDto[];
  voidedAt: string | null;
  voidedBy: { id: string; name: string } | null;
  voidReason: string | null;
  createdBy: { id: string; name: string } | null;
  createdAt: string;
  canVoid: boolean;
  /** Payments applied to this invoice, newest first, voided ones included. */
  payments: InvoicePaymentDto[];
  /** Money is owing and this user may record payments. */
  canPay: boolean;
}

/** The current (non-void) invoice of a job, shown on the job page. */
export interface JobInvoiceRefDto {
  id: string;
  number: number;
  status: InvoiceStatus;
}
