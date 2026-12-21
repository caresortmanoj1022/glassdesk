import { z } from 'zod';

/** A calendar month, `YYYY-MM`. */
export const statementMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use a month like 2026-11');

export const statementQuerySchema = z.object({
  /** Defaults to the current month. */
  month: statementMonthSchema.optional(),
});
export type StatementQuery = z.infer<typeof statementQuerySchema>;

/** Aging buckets, by days past the invoice's due date on the statement date. */
export const STATEMENT_AGING_BUCKETS = ['current', 'days1to30', 'days31to60', 'days61to90', 'over90'] as const;
export type StatementAgingBucket = (typeof STATEMENT_AGING_BUCKETS)[number];
export const STATEMENT_AGING_LABELS: Record<StatementAgingBucket, string> = {
  current: 'Current',
  days1to30: '1–30 days',
  days31to60: '31–60 days',
  days61to90: '61–90 days',
  over90: 'Over 90 days',
};

export function agingBucket(daysOverdue: number): StatementAgingBucket {
  if (daysOverdue <= 0) return 'current';
  if (daysOverdue <= 30) return 'days1to30';
  if (daysOverdue <= 60) return 'days31to60';
  if (daysOverdue <= 90) return 'days61to90';
  return 'over90';
}

export interface StatementActivityDto {
  /** YYYY-MM-DD */
  date: string;
  kind: 'INVOICE' | 'PAYMENT';
  /** Invoice or payment id, for links. */
  id: string;
  description: string;
  /** Invoice total (charges) or payment amount (credits); the other is 0. */
  chargeCents: number;
  creditCents: number;
  /** Running balance after this line. */
  balanceCents: number;
}

export interface StatementOpenInvoiceDto {
  id: string;
  number: number;
  locationCode: string;
  poNumber: string | null;
  issueDate: string;
  dueDate: string;
  totalCents: number;
  /** What was still owing on the statement date. */
  balanceCents: number;
  daysOverdue: number;
  bucket: StatementAgingBucket;
}

export interface StatementDto {
  customer: {
    id: string;
    name: string;
    addressLines: string[];
    email: string | null;
    paymentTermsDays: number | null;
    gstNumber: string | null;
  };
  issuer: {
    businessName: string;
    addressLines: string[];
    phone: string | null;
    email: string | null;
    gstNumber: string | null;
  };
  /** Locations the statement covers (what the viewer can see). */
  locations: { code: string; name: string }[];
  month: string;
  /** First and last day of the month. */
  periodStart: string;
  periodEnd: string;
  /** The month's last day, or today for the current month. Balances and aging are as of this day. */
  statementDate: string;
  openingBalanceCents: number;
  chargesCents: number;
  creditsCents: number;
  /** Opening + charges − credits. Negative means the customer is in credit. */
  closingBalanceCents: number;
  activity: StatementActivityDto[];
  openInvoices: StatementOpenInvoiceDto[];
  aging: Record<StatementAgingBucket, number>;
  /** Payments received but not yet applied to an invoice, on the statement date. */
  unappliedCreditCents: number;
}

/** Every business account's statement for one month, for printing them in one go. */
export interface StatementRunDto {
  month: string;
  statementDate: string;
  /** Business accounts owing money or in credit at the statement date, by name. */
  statements: StatementDto[];
}
