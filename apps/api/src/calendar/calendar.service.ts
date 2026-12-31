import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  PIN_ROLES,
  RESCHEDULABLE_STATUSES,
  type CalendarEventDetailDto,
  type CalendarEventDto,
  type CalendarQuery,
  type CalendarStaffDto,
  type RescheduleInput,
} from '@glassdesk/shared';
import type { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { assertWithinOpeningHours } from '../locations/opening-hours';
import { PrismaService } from '../prisma/prisma.service';
import { lockRows } from '../prisma/row-lock';

const eventInclude = {
  customer: { select: { displayName: true, type: true, phone: true, email: true } },
  vehicle: { select: { year: true, make: true, model: true, vin: true, licensePlate: true } },
  assignedUser: { select: { id: true, name: true } },
  lines: {
    orderBy: { sortOrder: 'asc' },
    select: { id: true, kind: true, code: true, description: true, quantity: true, lineTotalCents: true },
  },
} satisfies Prisma.JobInclude;

type JobWithEvent = Prisma.JobGetPayload<{ include: typeof eventInclude }>;

function vehicleLabel(v: JobWithEvent['vehicle']): string | null {
  if (!v) return null;
  return [v.year, v.make, v.model].filter(Boolean).join(' ') || null;
}

function toEvent(job: JobWithEvent): CalendarEventDto {
  const auth = requireAuth();
  const mainLine = job.lines.find((l) => l.kind === 'SERVICE') ?? job.lines[0];
  return {
    id: job.id,
    number: job.number,
    status: job.status,
    locationId: job.locationId,
    start: job.scheduledStart!.toISOString(),
    end: job.scheduledEnd!.toISOString(),
    isDropOff: job.isDropOff,
    title: mainLine?.description ?? `Job #${job.number}`,
    customerName: job.customer.displayName,
    customerType: job.customer.type,
    vehicle: vehicleLabel(job.vehicle),
    assignedUser: job.assignedUser,
    totalCents: job.totalCents,
    canReschedule: RESCHEDULABLE_STATUSES.includes(job.status) && auth.permissions.has('jobs.write'),
  };
}

@Injectable()
export class CalendarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /** Jobs overlapping [from, to) at the active location(s); location filtering is done by the scoped client. */
  async list(q: CalendarQuery): Promise<CalendarEventDto[]> {
    const jobs = await this.prisma.db.job.findMany({
      where: {
        deletedAt: null,
        status: { not: 'CANCELLED' },
        scheduledStart: { lt: q.to, not: null },
        scheduledEnd: { gt: q.from, not: null },
        ...(q.assignee ? { assignedUserId: q.assignee === 'unassigned' ? null : q.assignee } : {}),
      },
      include: eventInclude,
      orderBy: { scheduledStart: 'asc' },
      take: 2000,
    });
    return jobs.map(toEvent);
  }

  async get(id: string): Promise<CalendarEventDetailDto> {
    const job = await this.prisma.db.job.findFirst({
      where: { id, deletedAt: null, scheduledStart: { not: null }, scheduledEnd: { not: null } },
      include: {
        ...eventInclude,
        notes: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, select: { id: true, body: true, createdAt: true } },
      },
    });
    if (!job) throw new NotFoundException('Appointment not found');
    return {
      ...toEvent(job),
      customerPhone: job.customer.phone,
      customerEmail: job.customer.email,
      vin: job.vehicle?.vin ?? null,
      licensePlate: job.vehicle?.licensePlate ?? null,
      poNumber: job.poNumber,
      customerNotes: job.customerNotes,
      subtotalCents: job.subtotalCents,
      taxCents: job.taxCents,
      lines: job.lines.map((l) => ({ ...l, quantity: l.quantity.toString() })),
      notes: job.notes.map((n) => ({ id: n.id, body: n.body, createdAt: n.createdAt.toISOString() })),
    };
  }

  /** Move, resize or reassign an appointment. Audited with before/after. */
  async reschedule(id: string, input: RescheduleInput): Promise<CalendarEventDto> {
    return this.prisma.db.$transaction(async (tx) => {
      await lockRows(tx, 'jobs', [id]);
      const before = await tx.job.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Appointment not found');
      if (!RESCHEDULABLE_STATUSES.includes(before.status)) {
        throw new ConflictException('Completed, invoiced or cancelled jobs cannot be moved');
      }
      if (input.assignedUserId) {
        const assignee = await tx.user.findFirst({
          where: {
            id: input.assignedUserId,
            deletedAt: null,
            isActive: true,
            role: { in: [...PIN_ROLES] },
            locations: { some: { locationId: before.locationId } },
          },
        });
        if (!assignee) throw new BadRequestException('That person does not work at this job\'s location');
      }
      await assertWithinOpeningHours(tx, before.locationId, input.scheduledStart, input.scheduledEnd, {
        start: before.scheduledStart,
        end: before.scheduledEnd,
      });
      const job = await tx.job.update({
        where: { id },
        data: {
          scheduledStart: input.scheduledStart,
          scheduledEnd: input.scheduledEnd,
          ...(input.assignedUserId !== undefined ? { assignedUserId: input.assignedUserId } : {}),
          ...(input.isDropOff !== undefined ? { isDropOff: input.isDropOff } : {}),
        },
        include: eventInclude,
      });
      const pick = (j: { scheduledStart: Date | null; scheduledEnd: Date | null; assignedUserId: string | null; isDropOff: boolean }) => ({
        scheduledStart: j.scheduledStart,
        scheduledEnd: j.scheduledEnd,
        assignedUserId: j.assignedUserId,
        isDropOff: j.isDropOff,
      });
      await this.audit.record(tx, {
        entityType: 'Job',
        entityId: id,
        action: 'reschedule',
        before: pick(before),
        after: pick(job),
        locationId: before.locationId,
      });
      return toEvent(job);
    });
  }

  /** People who can be booked: technicians and managers at the active location(s). */
  async staff(): Promise<CalendarStaffDto[]> {
    const auth = requireAuth();
    const users = await this.prisma.db.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        role: { in: [...PIN_ROLES] },
        // Display filter only (narrow to the location picked in the switcher);
        // access control is already applied by the scoped client.
        ...(auth.scopeLocationIds === 'ALL' ? {} : { locations: { some: { locationId: { in: [...auth.scopeLocationIds] } } } }),
      },
      include: { locations: { select: { locationId: true } } },
      orderBy: { name: 'asc' },
    });
    return users.map((u) => ({ id: u.id, name: u.name, role: u.role, locationIds: u.locations.map((l) => l.locationId) }));
  }
}
