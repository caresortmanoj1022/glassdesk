import { z } from 'zod';
import type { CustomerType, ItemKind, JobStatus, Role } from '../enums';
import { uuid } from './common';

/** Longest range one calendar request may cover (a month view shows 6 weeks). */
export const CALENDAR_MAX_RANGE_DAYS = 62;

/** Only these jobs can be moved on the calendar; finished work keeps its history. */
export const RESCHEDULABLE_STATUSES: readonly JobStatus[] = ['QUOTE', 'SCHEDULED', 'IN_PROGRESS'];

export const calendarQuerySchema = z
  .object({
    from: z.coerce.date(),
    to: z.coerce.date(),
    /** "unassigned" or a user id */
    assignee: z.union([z.literal('unassigned'), uuid]).optional(),
  })
  .refine((q) => q.to > q.from, { message: '"to" must be after "from"', path: ['to'] })
  .refine((q) => q.to.getTime() - q.from.getTime() <= CALENDAR_MAX_RANGE_DAYS * 86_400_000, {
    message: `Range can be at most ${CALENDAR_MAX_RANGE_DAYS} days`,
    path: ['to'],
  });
export type CalendarQuery = z.infer<typeof calendarQuerySchema>;

export const rescheduleSchema = z
  .object({
    scheduledStart: z.coerce.date(),
    scheduledEnd: z.coerce.date(),
    /** Omit to keep the current technician; null to unassign. */
    assignedUserId: uuid.nullable().optional(),
    isDropOff: z.boolean().optional(),
  })
  .refine((v) => v.scheduledEnd > v.scheduledStart, {
    message: 'End must be after start',
    path: ['scheduledEnd'],
  })
  .refine((v) => v.scheduledEnd.getTime() - v.scheduledStart.getTime() <= 12 * 3_600_000, {
    message: 'An appointment can be at most 12 hours',
    path: ['scheduledEnd'],
  });
export type RescheduleInput = z.infer<typeof rescheduleSchema>;

export interface CalendarPerson {
  id: string;
  name: string;
}

export interface CalendarEventDto {
  id: string;
  number: number;
  status: JobStatus;
  locationId: string;
  start: string;
  end: string;
  isDropOff: boolean;
  /** Main service on the job, e.g. "Windshield replacement - standard". */
  title: string;
  customerName: string;
  customerType: CustomerType;
  vehicle: string | null;
  assignedUser: CalendarPerson | null;
  totalCents: number;
  canReschedule: boolean;
}

export interface CalendarEventDetailDto extends CalendarEventDto {
  customerPhone: string | null;
  customerEmail: string | null;
  vin: string | null;
  licensePlate: string | null;
  poNumber: string | null;
  customerNotes: string | null;
  subtotalCents: number;
  taxCents: number;
  lines: {
    id: string;
    kind: ItemKind;
    code: string | null;
    description: string;
    quantity: string;
    lineTotalCents: number;
  }[];
  notes: { id: string; body: string; createdAt: string }[];
}

export interface CalendarStaffDto {
  id: string;
  name: string;
  role: Role;
  locationIds: string[];
}
