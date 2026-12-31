import { z } from 'zod';
import { ITEM_KINDS, JOB_STATUSES, type CustomerType, type ItemKind, type JobStatus } from '../enums';
import { quantityToMilli } from '../money';
import { optionalText, queryBool, uuid } from './common';
import type { JobInvoiceRefDto } from './invoice';
import type { JobPartOnOrderDto } from './purchasing';

export const JOB_PAGE_SIZE = 50;
export const JOB_MAX_LINES = 100;
/** The most one job (or one of its lines) can add up to: $10,000,000, well inside the database's whole-cents column. */
export const JOB_MAX_TOTAL_CENTS = 1_000_000_000;

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  QUOTE: 'Quote',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  INVOICED: 'Invoiced',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
};

/**
 * Status changes a person can make on the job screen. INVOICED and PAID are set only by
 * invoices and payments (milestone 5), so no manual transition leads to them.
 */
export const JOB_TRANSITIONS: Record<JobStatus, readonly JobStatus[]> = {
  QUOTE: ['SCHEDULED', 'IN_PROGRESS', 'CANCELLED'],
  SCHEDULED: ['IN_PROGRESS', 'QUOTE', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'SCHEDULED', 'CANCELLED'],
  COMPLETED: ['IN_PROGRESS'],
  INVOICED: [],
  PAID: [],
  CANCELLED: ['QUOTE'],
};

export function canTransition(from: JobStatus, to: JobStatus): boolean {
  return JOB_TRANSITIONS[from].includes(to);
}

/** Lines, customer and prices can change until the work is completed. */
export const EDITABLE_JOB_STATUSES: readonly JobStatus[] = ['QUOTE', 'SCHEDULED', 'IN_PROGRESS'];

/** Only jobs that never became work can be deleted; the rest are cancelled. */
export const DELETABLE_JOB_STATUSES: readonly JobStatus[] = ['QUOTE', 'CANCELLED'];

const quantity = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .refine((v) => {
    try {
      const milli = quantityToMilli(v);
      return milli > 0 && milli <= 1_000_000_000;
    } catch {
      return false;
    }
  }, 'Enter a quantity above 0 with up to 3 decimals');

export const jobLineInputSchema = z
  .object({
    /** From the price list; the API fills code, name, price and taxable from it when they are left out. */
    catalogItemId: uuid.nullable().optional(),
    kind: z.enum(ITEM_KINDS).optional(),
    code: optionalText(40),
    description: z.string().trim().max(300).optional(),
    quantity,
    /** Left out = the price for the job's price level. */
    unitPriceCents: z.number().int().min(0).max(100_000_000).optional(),
    taxable: z.boolean().optional(),
  })
  .refine((l) => l.catalogItemId || (l.description && l.kind), {
    message: 'Pick an item from the price list, or enter a type and description',
    path: ['description'],
  })
  .refine((l) => l.catalogItemId || l.unitPriceCents !== undefined, {
    message: 'Enter a price',
    path: ['unitPriceCents'],
  });
export type JobLineInput = z.input<typeof jobLineInputSchema>;

const isoDate = z.coerce.date();

const jobFields = z.object({
  customerId: uuid,
  vehicleId: uuid.nullable().optional(),
  /** Needed only when "All locations" is selected; otherwise the active location is used. */
  locationId: uuid.optional(),
  /** Left out = the customer's price level, or the default level. */
  priceTierId: uuid.nullable().optional(),
  poNumber: optionalText(40),
  customerGstNumber: optionalText(30),
  customerNotes: optionalText(2000),
  scheduledStart: isoDate.nullable().optional(),
  scheduledEnd: isoDate.nullable().optional(),
  isDropOff: z.boolean().optional(),
  assignedUserId: uuid.nullable().optional(),
  quoteExpiresAt: isoDate.nullable().optional(),
  lines: z.array(jobLineInputSchema).max(JOB_MAX_LINES).optional(),
});

function checkSchedule(j: { scheduledStart?: Date | null; scheduledEnd?: Date | null }, ctx: z.RefinementCtx) {
  const hasStart = j.scheduledStart != null;
  const hasEnd = j.scheduledEnd != null;
  if (hasStart !== hasEnd) {
    ctx.addIssue({ code: 'custom', path: ['scheduledEnd'], message: 'Enter both a start and an end time' });
  } else if (hasStart && j.scheduledEnd! <= j.scheduledStart!) {
    ctx.addIssue({ code: 'custom', path: ['scheduledEnd'], message: 'The end must be after the start' });
  }
}

export const jobCreateSchema = jobFields.extend({ status: z.enum(['QUOTE', 'SCHEDULED']).optional() }).superRefine((j, ctx) => {
  checkSchedule(j, ctx);
  if (j.status === 'SCHEDULED' && !j.scheduledStart) {
    ctx.addIssue({ code: 'custom', path: ['scheduledStart'], message: 'A scheduled job needs a date and time' });
  }
});
export type JobCreateInput = z.infer<typeof jobCreateSchema>;

/** The API re-checks the schedule against the merged record. */
export const jobUpdateSchema = jobFields.omit({ locationId: true }).partial().superRefine((j, ctx) => {
  if (j.scheduledStart !== undefined && j.scheduledEnd !== undefined) checkSchedule(j, ctx);
});
export type JobUpdateInput = z.infer<typeof jobUpdateSchema>;

export const jobStatusChangeSchema = z
  .object({
    to: z.enum(JOB_STATUSES),
    reason: optionalText(500),
  })
  .refine((s) => s.to !== 'CANCELLED' || !!s.reason, { message: 'Say why the job is cancelled', path: ['reason'] });
export type JobStatusChangeInput = z.infer<typeof jobStatusChangeSchema>;

/** Moving a job to another shop (owner only). */
export const jobMoveSchema = z.object({
  locationId: uuid,
  reason: z.string().trim().min(1, 'Say why the job is moving').max(500),
});
export type JobMoveInput = z.infer<typeof jobMoveSchema>;

export const jobNoteCreateSchema = z.object({ body: z.string().trim().min(1, 'Write a note').max(4000) });
export type JobNoteCreateInput = z.infer<typeof jobNoteCreateSchema>;

export const jobListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  /** Comma-separated, e.g. "QUOTE,SCHEDULED". */
  status: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').filter(Boolean) : []))
    .pipe(z.array(z.enum(JOB_STATUSES))),
  customerId: uuid.optional(),
  includeDeleted: queryBool,
  cursor: z.coerce.number().int().min(0).default(0),
});
export type JobListQuery = z.infer<typeof jobListQuerySchema>;

// ───────────── Responses

export interface JobSummaryDto {
  id: string;
  number: number;
  status: JobStatus;
  locationId: string;
  locationCode: string;
  customerId: string;
  customerName: string;
  customerType: CustomerType;
  vehicle: string | null;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  assignedUser: { id: string; name: string } | null;
  totalCents: number;
  poNumber: string | null;
  /** The customer needs a PO number on invoices and this job has none yet. */
  poMissing: boolean;
  createdAt: string;
  deletedAt: string | null;
}

export interface JobLineDto {
  id: string;
  sortOrder: number;
  catalogItemId: string | null;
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

export interface JobNoteDto {
  id: string;
  body: string;
  author: { id: string; name: string } | null;
  createdAt: string;
}

export interface JobStatusChangeDto {
  id: string;
  fromStatus: JobStatus | null;
  toStatus: JobStatus;
  reason: string | null;
  changedBy: { id: string; name: string } | null;
  changedAt: string;
}

// ───────────── Photos

/** Photos from the shop iPad or a phone. Larger files are refused. */
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
export const PHOTO_MAX_PER_JOB = 50;
export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'] as const;
export type PhotoMimeType = (typeof PHOTO_MIME_TYPES)[number];

export const jobPhotoCaptionSchema = z.object({ caption: optionalText(200) });

export interface JobPhotoDto {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  caption: string | null;
  uploadedBy: { id: string; name: string } | null;
  createdAt: string;
  /** Same-origin path the browser can load with its session cookie. */
  url: string;
}

export interface JobDto extends JobSummaryDto {
  vehicleId: string | null;
  vehicleVin: string | null;
  vehiclePlate: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  customerTaxExempt: boolean;
  customerPoRequired: boolean;
  priceTierId: string | null;
  priceTierName: string | null;
  customerGstNumber: string | null;
  customerNotes: string | null;
  isDropOff: boolean;
  quoteExpiresAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  subtotalCents: number;
  taxCents: number;
  lines: JobLineDto[];
  notes: JobNoteDto[];
  photos: JobPhotoDto[];
  statusChanges: JobStatusChangeDto[];
  /** The job's current invoice, if it has one that is not void. */
  invoice: JobInvoiceRefDto | null;
  /** Parts ordered from suppliers for this job (placed orders only, not drafts or cancelled). */
  partsOnOrder: JobPartOnOrderDto[];
  /** Completed with lines and (if the customer needs one) a PO number, so it can be invoiced now. */
  canInvoice: boolean;
  /** Status changes this user may make now. */
  allowedTransitions: JobStatus[];
  canEdit: boolean;
  canDelete: boolean;
  createdBy: { id: string; name: string } | null;
  updatedAt: string;
}
