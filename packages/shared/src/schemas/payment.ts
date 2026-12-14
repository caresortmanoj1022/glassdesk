import { z } from 'zod';
import { PAYMENT_METHODS, type InvoiceStatus, type PaymentMethod } from '../enums';
import { optionalText, uuid } from './common';

export const PAYMENT_PAGE_SIZE = 50;
/** $1,000,000.00, well above any real cheque; stops a typo of extra zeros. */
export const PAYMENT_MAX_CENTS = 100_000_000;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  DEBIT: 'Debit',
  CREDIT_CARD: 'Credit card',
  CHEQUE: 'Cheque',
  E_TRANSFER: 'E-transfer',
  OTHER: 'Other',
};

/** Paid when the payments cover the total, part paid when some money is in. */
export function invoiceStatusFor(totalCents: number, paidCents: number): Exclude<InvoiceStatus, 'VOID'> {
  if (paidCents <= 0) return 'ISSUED';
  return paidCents >= totalCents ? 'PAID' : 'PARTIALLY_PAID';
}

const allocation = z.object({
  invoiceId: uuid,
  amountCents: z.number().int().positive('Each amount must be more than zero').max(PAYMENT_MAX_CENTS),
});

const allocations = z
  .array(allocation)
  .max(200)
  .refine((a) => new Set(a.map((x) => x.invoiceId)).size === a.length, 'Each invoice can appear only once');

/**
 * One payment can pay several invoices of the same customer (a dealer's monthly cheque).
 * Whatever is not applied to an invoice stays on the account as credit.
 */
export const paymentCreateSchema = z
  .object({
    customerId: uuid,
    /** Where the money was received. Defaults to the location being worked in. */
    locationId: uuid.optional(),
    method: z.enum(PAYMENT_METHODS),
    amountCents: z.number().int().positive('Enter the amount received').max(PAYMENT_MAX_CENTS),
    /** Defaults to now. */
    receivedAt: z.string().datetime({ offset: true }).optional(),
    /** Cheque number, e-transfer reference, last 4 digits of a card. */
    reference: optionalText(100),
    notes: optionalText(500),
    allocations: allocations.default([]),
  })
  .refine((p) => p.allocations.reduce((s, a) => s + a.amountCents, 0) <= p.amountCents, {
    message: 'The amounts for the invoices add up to more than the payment',
    path: ['allocations'],
  });
export type PaymentCreateInput = z.infer<typeof paymentCreateSchema>;

/** Use credit left on a payment to pay more invoices. */
export const paymentApplySchema = z.object({ allocations: allocations.refine((a) => a.length > 0, 'Choose an invoice') });
export type PaymentApplyInput = z.infer<typeof paymentApplySchema>;

/** Payments are never deleted. A mistake is voided with a reason and the invoices it paid owe again. */
export const paymentVoidSchema = z.object({
  reason: z.string().trim().min(3, 'Say why the payment is being voided').max(500),
});
export type PaymentVoidInput = z.infer<typeof paymentVoidSchema>;

export const paymentListQuerySchema = z.object({
  customerId: uuid.optional(),
  /** Only payments with money not yet applied to an invoice. */
  withCredit: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  cursor: z.coerce.number().int().min(0).default(0),
});
export type PaymentListQuery = z.infer<typeof paymentListQuerySchema>;

// ───────────── Responses

export interface PaymentAllocationDto {
  id: string;
  invoiceId: string;
  invoiceNumber: number;
  amountCents: number;
}

export interface PaymentDto {
  id: string;
  locationId: string;
  locationCode: string;
  customerId: string;
  customerName: string;
  method: PaymentMethod;
  amountCents: number;
  /** Applied to invoices; the rest is credit on the account. Zero once voided. */
  appliedCents: number;
  unappliedCents: number;
  receivedAt: string;
  reference: string | null;
  notes: string | null;
  allocations: PaymentAllocationDto[];
  recordedBy: { id: string; name: string } | null;
  voidedAt: string | null;
  voidedBy: { id: string; name: string } | null;
  voidReason: string | null;
  createdAt: string;
  canVoid: boolean;
}

/** A payment as listed on the invoice it paid. */
export interface InvoicePaymentDto {
  paymentId: string;
  method: PaymentMethod;
  reference: string | null;
  receivedAt: string;
  /** The part of the payment applied to this invoice. */
  amountCents: number;
  /** The whole payment, which may have paid other invoices too. */
  paymentAmountCents: number;
  voided: boolean;
}
