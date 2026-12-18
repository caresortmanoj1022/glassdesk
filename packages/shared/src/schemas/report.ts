import { z } from 'zod';
import { isoDaySchema } from './export';
import type { StatementAgingBucket } from './statement';

/** Longest sales report range, so one request can't read the whole history day by day. */
export const SALES_REPORT_MAX_DAYS = 732;

const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;

/** Sales for a range of invoice dates, both ends included. */
export const salesReportQuerySchema = z
  .object({ from: isoDaySchema, to: isoDaySchema })
  .refine((v) => v.from <= v.to, { path: ['to'], message: 'The end date is before the start date' })
  .refine((v) => dayNumber(v.to) - dayNumber(v.from) < SALES_REPORT_MAX_DAYS, { path: ['to'], message: 'Pick two years or less' });
export type SalesReportQuery = z.infer<typeof salesReportQuerySchema>;

export interface SalesFigures {
  invoiceCount: number;
  /** Before GST. */
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export interface SalesReportDto {
  from: string;
  to: string;
  /** Rows are per day for ranges up to about two months, otherwise per month. */
  groupBy: 'day' | 'month';
  totals: SalesFigures & {
    /** Services and parts before GST; together they make the subtotal. */
    servicesCents: number;
    partsCents: number;
  };
  /** Money received in the same days (cash view), void payments left out. */
  paymentsReceivedCents: number;
  byLocation: (SalesFigures & { locationId: string; code: string; name: string })[];
  /** `YYYY-MM-DD` or `YYYY-MM`; every day or month in the range, including empty ones. */
  byPeriod: (SalesFigures & { period: string })[];
  /** Top 10 by sales before GST. */
  topCustomers: (SalesFigures & { customerId: string; name: string })[];
}

export interface UnpaidInvoiceDto {
  id: string;
  number: number;
  locationCode: string;
  poNumber: string | null;
  issueDate: string;
  dueDate: string;
  totalCents: number;
  balanceCents: number;
  daysOverdue: number;
  bucket: StatementAgingBucket;
}

export interface UnpaidCustomerDto {
  customerId: string;
  name: string;
  phone: string | null;
  email: string | null;
  aging: Record<StatementAgingBucket, number>;
  balanceCents: number;
  oldestDaysOverdue: number;
  invoices: UnpaidInvoiceDto[];
}

/** What customers owe today, by how late it is. */
export interface UnpaidReportDto {
  asOf: string;
  invoiceCount: number;
  balanceCents: number;
  aging: Record<StatementAgingBucket, number>;
  /** Most owed first. */
  customers: UnpaidCustomerDto[];
}

export interface StockValueLocationDto {
  locationId: string;
  code: string;
  name: string;
  valueCents: number;
  /** Parts with stock on hand. */
  partCount: number;
}

export interface StockValueItemDto {
  itemId: string;
  code: string;
  name: string;
  unit: string;
  locationId: string;
  locationCode: string;
  onHand: number;
  /** Average cost of what is on hand; null when nothing is. */
  unitCostCents: number | null;
  valueCents: number;
}

/** Stock on hand at cost, from the ledger. */
export interface StockValueReportDto {
  asOf: string;
  valueCents: number;
  locations: StockValueLocationDto[];
  /** Highest value first. Rows below zero (more used than received) are included so they get fixed. */
  items: StockValueItemDto[];
}
