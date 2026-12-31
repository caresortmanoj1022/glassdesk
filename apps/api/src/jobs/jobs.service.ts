import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  DELETABLE_JOB_STATUSES,
  EDITABLE_JOB_STATUSES,
  JOB_MAX_TOTAL_CENTS,
  JOB_PAGE_SIZE,
  JOB_STATUS_LABELS,
  JOB_TRANSITIONS,
  PHOTO_MAX_PER_JOB,
  type JobPhotoDto,
  PIN_ROLES,
  calculateLine,
  formatCents,
  priceForTier,
  quantityToMilli,
  sumLines,
  type JobCreateInput,
  type JobDto,
  type JobLineInput,
  type JobListQuery,
  type JobMoveInput,
  type JobNoteDto,
  type JobStatus,
  type JobStatusChangeInput,
  type JobSummaryDto,
  type JobUpdateInput,
  type Paginated,
} from '@glassdesk/shared';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { assertWithinOpeningHours } from '../locations/opening-hours';
import { PrismaService } from '../prisma/prisma.service';
import { PurchaseOrdersService } from '../purchasing/purchase-orders.service';
import { StockService } from '../stock/stock.service';
import { lockRows } from '../prisma/row-lock';
import type { Tx } from '../prisma/types';
import { randomUUID } from 'node:crypto';
import { SequencesService } from '../sequences/sequences.service';
import { StorageService } from '../storage/storage.service';

const summaryInclude = {
  location: { select: { code: true } },
  customer: { select: { displayName: true, type: true, poRequired: true } },
  vehicle: { select: { year: true, make: true, model: true } },
  assignedUser: { select: { id: true, name: true } },
} satisfies Prisma.JobInclude;

const detailInclude = {
  ...summaryInclude,
  customer: { select: { displayName: true, type: true, poRequired: true, phone: true, email: true, taxExempt: true } },
  vehicle: { select: { year: true, make: true, model: true, vin: true, licensePlate: true } },
  priceTier: { select: { name: true } },
  lines: { orderBy: { sortOrder: 'asc' } },
  notes: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' } },
  photos: { where: { deletedAt: null }, orderBy: { createdAt: 'asc' } },
  statusChanges: { orderBy: { changedAt: 'asc' } },
  invoices: { where: { status: { not: 'VOID' } }, select: { id: true, number: true, status: true } },
} satisfies Prisma.JobInclude;

type SummaryRow = Prisma.JobGetPayload<{ include: typeof summaryInclude }>;
type DetailRow = Prisma.JobGetPayload<{ include: typeof detailInclude }>;

function vehicleText(v: { year: number | null; make: string | null; model: string | null } | null): string | null {
  if (!v) return null;
  return [v.year, v.make, v.model].filter(Boolean).join(' ') || null;
}

function toSummary(j: SummaryRow): JobSummaryDto {
  return {
    id: j.id,
    number: j.number,
    status: j.status,
    locationId: j.locationId,
    locationCode: j.location.code,
    customerId: j.customerId,
    customerName: j.customer.displayName,
    customerType: j.customer.type,
    vehicle: vehicleText(j.vehicle),
    scheduledStart: j.scheduledStart?.toISOString() ?? null,
    scheduledEnd: j.scheduledEnd?.toISOString() ?? null,
    assignedUser: j.assignedUser,
    totalCents: j.totalCents,
    poNumber: j.poNumber,
    poMissing: j.customer.poRequired && !j.poNumber,
    createdAt: j.createdAt.toISOString(),
    deletedAt: j.deletedAt?.toISOString() ?? null,
  };
}

/** Header fields recorded in the audit log (lines are logged separately as a list). */
function auditView(j: Prisma.JobGetPayload<{ include: { lines: true } }>) {
  const { lines, ...rest } = j;
  return {
    ...rest,
    lines: lines.map((l) => ({
      code: l.code,
      description: l.description,
      quantity: l.quantity.toString(),
      unitPriceCents: l.unitPriceCents,
      lineTotalCents: l.lineTotalCents,
    })),
  };
}

type PhotoRow = Prisma.JobPhotoGetPayload<object>;

function toPhotoDto(p: PhotoRow, uploadedBy: { id: string; name: string } | null): JobPhotoDto {
  return {
    id: p.id,
    fileName: p.fileName,
    mimeType: p.mimeType,
    sizeBytes: p.sizeBytes,
    caption: p.caption,
    uploadedBy,
    createdAt: p.createdAt.toISOString(),
    url: `/api/jobs/${p.jobId}/photos/${p.id}`,
  };
}

/** What the file really is, from its first bytes; the browser's claimed type is not trusted. */
export function sniffImage(data: Buffer): { mime: string; ext: string } | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (data.length >= 12 && data.toString('ascii', 4, 8) === 'ftyp' && /^(heic|heix|hevc|mif1|msf1|heif)$/.test(data.toString('ascii', 8, 12))) {
    return { mime: 'image/heic', ext: 'heic' };
  }
  return null;
}

export interface UploadedPhoto {
  buffer: Buffer;
  originalname: string;
  size: number;
}

interface PricingContext {
  priceTierId: string | null;
  taxRateBps: number;
  taxCode: string | null;
  taxExempt: boolean;
}

/**
 * Quotes and jobs. Location filtering comes from the scoped client (`prisma.db`);
 * nothing here filters by location by hand.
 */
/** Refuses a job whose total would not fit (and would be a typing mistake anyway). */
function withinLimit<T extends { totalCents: number }>(totals: T): T {
  if (totals.totalCents > JOB_MAX_TOTAL_CENTS) throw new BadRequestException(`The job total is more than ${formatCents(JOB_MAX_TOTAL_CENTS)}`);
  return totals;
}

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sequences: SequencesService,
    private readonly storage: StorageService,
    private readonly stock: StockService,
    private readonly orders: PurchaseOrdersService,
  ) {}

  async list(q: JobListQuery): Promise<Paginated<JobSummaryDto>> {
    const where: Prisma.JobWhereInput = {
      ...(q.includeDeleted ? {} : { deletedAt: null }),
      ...(q.status.length ? { status: { in: q.status } } : {}),
      ...(q.customerId ? { customerId: q.customerId } : {}),
    };
    if (q.q) {
      const contains = { contains: q.q, mode: 'insensitive' } as const;
      const n = /^#?\d{1,9}$/.test(q.q) ? Number(q.q.replace('#', '')) : null;
      where.OR = [
        ...(n !== null ? [{ number: n }] : []),
        { poNumber: contains },
        { customer: { displayName: contains } },
        { customer: { phone: contains } },
        { vehicle: { OR: [{ vin: contains }, { licensePlate: contains }, { make: contains }, { model: contains }] } },
      ];
    }
    const rows = await this.prisma.db.job.findMany({
      where,
      include: summaryInclude,
      orderBy: [{ number: 'desc' }],
      skip: q.cursor,
      take: JOB_PAGE_SIZE + 1,
    });
    const more = rows.length > JOB_PAGE_SIZE;
    return { items: rows.slice(0, JOB_PAGE_SIZE).map(toSummary), nextCursor: more ? String(q.cursor + JOB_PAGE_SIZE) : null };
  }

  async get(id: string): Promise<JobDto> {
    const row = await this.prisma.db.job.findFirst({ where: { id }, include: detailInclude });
    if (!row) throw new NotFoundException('Job not found');
    return this.toDetail(row);
  }

  async create(input: JobCreateInput): Promise<JobDto> {
    const auth = requireAuth();
    const locationId = input.locationId ?? auth.activeLocationId;
    if (!locationId) throw new BadRequestException('Choose the location for this job');
    const id = await this.prisma.db.$transaction(async (tx) => {
      const customer = await this.loadCustomer(tx, input.customerId);
      if (input.vehicleId) await this.checkVehicle(tx, input.customerId, input.vehicleId);
      if (input.assignedUserId) await this.checkAssignee(tx, input.assignedUserId, locationId);
      await assertWithinOpeningHours(tx, locationId, input.scheduledStart ?? null, input.scheduledEnd ?? null);
      const pricing = await this.pricing(tx, locationId, input.priceTierId ?? customer.priceTierId, customer.taxExempt);
      const lines = await this.buildLines(tx, input.lines ?? [], pricing);
      const totals = withinLimit(sumLines(lines));
      const status: JobStatus = input.status ?? 'QUOTE';
      const number = await this.sequences.next(tx, 'job');
      const by = auth.actingUserId ?? auth.userId;
      const job = await tx.job.create({
        data: {
          number,
          locationId,
          customerId: input.customerId,
          vehicleId: input.vehicleId ?? null,
          status,
          priceTierId: pricing.priceTierId,
          poNumber: input.poNumber ?? null,
          customerGstNumber: input.customerGstNumber ?? customer.gstNumber ?? null,
          customerNotes: input.customerNotes ?? null,
          scheduledStart: input.scheduledStart ?? null,
          scheduledEnd: input.scheduledEnd ?? null,
          isDropOff: input.isDropOff ?? false,
          assignedUserId: input.assignedUserId ?? null,
          quoteExpiresAt: input.quoteExpiresAt ?? null,
          createdById: by,
          ...totals,
        },
      });
      if (lines.length) await tx.jobLine.createMany({ data: lines.map((l) => ({ ...l, jobId: job.id })) });
      await tx.jobStatusChange.create({ data: { jobId: job.id, fromStatus: null, toStatus: status, changedById: by } });
      const full = await tx.job.findFirstOrThrow({ where: { id: job.id }, include: { lines: true } });
      await this.audit.record(tx, { entityType: 'Job', entityId: job.id, action: 'create', after: auditView(full), locationId });
      return job.id;
    });
    return this.get(id);
  }

  async update(id: string, input: JobUpdateInput): Promise<JobDto> {
    await this.prisma.db.$transaction(async (tx) => {
      // One change to a job at a time: an edit must not land on lines a status change just used.
      await lockRows(tx, 'jobs', [id]);
      const before = await tx.job.findFirst({ where: { id, deletedAt: null }, include: { lines: true } });
      if (!before) throw new NotFoundException('Job not found');
      if (!EDITABLE_JOB_STATUSES.includes(before.status)) {
        throw new ConflictException(`A ${JOB_STATUS_LABELS[before.status].toLowerCase()} job cannot be edited. Reopen it first.`);
      }
      const customerId = input.customerId ?? before.customerId;
      const customer = await this.loadCustomer(tx, customerId);
      const vehicleId = input.vehicleId !== undefined ? input.vehicleId : customerId === before.customerId ? before.vehicleId : null;
      if (vehicleId) await this.checkVehicle(tx, customerId, vehicleId);
      if (input.assignedUserId) await this.checkAssignee(tx, input.assignedUserId, before.locationId);

      const start = input.scheduledStart !== undefined ? input.scheduledStart : before.scheduledStart;
      const end = input.scheduledEnd !== undefined ? input.scheduledEnd : before.scheduledEnd;
      if ((start == null) !== (end == null)) throw new BadRequestException('Enter both a start and an end time');
      if (start && end && end <= start) throw new BadRequestException('The end must be after the start');
      if (!start && before.status === 'SCHEDULED') {
        throw new BadRequestException('A scheduled job needs a date and time. Move it back to a quote to clear the schedule.');
      }
      await assertWithinOpeningHours(tx, before.locationId, start, end, { start: before.scheduledStart, end: before.scheduledEnd });

      const tierChanged = input.priceTierId !== undefined || customerId !== before.customerId;
      const tierId = input.priceTierId !== undefined ? input.priceTierId : tierChanged ? customer.priceTierId : before.priceTierId;
      const pricing = await this.pricing(tx, before.locationId, tierId, customer.taxExempt);

      let totals = { subtotalCents: before.subtotalCents, taxCents: before.taxCents, totalCents: before.totalCents };
      if (input.lines) {
        const lines = await this.buildLines(tx, input.lines, pricing);
        totals = withinLimit(sumLines(lines));
        await tx.jobLine.deleteMany({ where: { jobId: id } });
        if (lines.length) await tx.jobLine.createMany({ data: lines.map((l) => ({ ...l, jobId: id })) });
      }

      await tx.job.update({
        where: { id },
        data: {
          customerId,
          vehicleId,
          priceTierId: pricing.priceTierId,
          ...(input.poNumber !== undefined ? { poNumber: input.poNumber } : {}),
          ...(input.customerGstNumber !== undefined ? { customerGstNumber: input.customerGstNumber } : {}),
          ...(input.customerNotes !== undefined ? { customerNotes: input.customerNotes } : {}),
          ...(input.isDropOff !== undefined ? { isDropOff: input.isDropOff } : {}),
          ...(input.assignedUserId !== undefined ? { assignedUserId: input.assignedUserId } : {}),
          ...(input.quoteExpiresAt !== undefined ? { quoteExpiresAt: input.quoteExpiresAt } : {}),
          scheduledStart: start,
          scheduledEnd: end,
          ...totals,
        },
      });
      const after = await tx.job.findFirstOrThrow({ where: { id }, include: { lines: true } });
      await this.audit.record(tx, {
        entityType: 'Job',
        entityId: id,
        action: 'update',
        before: auditView(before),
        after: auditView(after),
        locationId: before.locationId,
      });
    });
    return this.get(id);
  }

  async changeStatus(id: string, input: JobStatusChangeInput): Promise<JobDto> {
    const auth = requireAuth();
    await this.prisma.db.$transaction(async (tx) => {
      await lockRows(tx, 'jobs', [id]);
      const before = await tx.job.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Job not found');
      if (before.status === input.to) throw new ConflictException(`The job is already ${JOB_STATUS_LABELS[input.to].toLowerCase()}`);
      if (!JOB_TRANSITIONS[before.status].includes(input.to)) {
        throw new ConflictException(
          `A ${JOB_STATUS_LABELS[before.status].toLowerCase()} job cannot be moved to ${JOB_STATUS_LABELS[input.to].toLowerCase()}`,
        );
      }
      if (input.to === 'SCHEDULED' && !before.scheduledStart) {
        throw new BadRequestException('Give the job a date and time before scheduling it');
      }
      const now = new Date();
      const data: Prisma.JobUpdateInput = { status: input.to };
      if (input.to === 'IN_PROGRESS' && !before.startedAt) data.startedAt = now;
      if (input.to === 'COMPLETED') data.completedAt = now;
      if (before.status === 'COMPLETED') data.completedAt = null;
      if (input.to === 'CANCELLED') {
        data.cancelledAt = now;
        data.cancelReason = input.reason ?? null;
      }
      if (before.status === 'CANCELLED') {
        data.cancelledAt = null;
        data.cancelReason = null;
      }
      const row = await tx.job.update({ where: { id }, data });
      await tx.jobStatusChange.create({
        data: {
          jobId: id,
          fromStatus: before.status,
          toStatus: input.to,
          reason: input.reason ?? null,
          changedById: auth.actingUserId ?? auth.userId,
        },
      });
      await this.audit.record(tx, {
        entityType: 'Job',
        entityId: id,
        action: 'status',
        before: { status: before.status },
        after: { status: row.status, reason: input.reason ?? null },
        locationId: before.locationId,
      });
      // Completing a job uses up its stock parts; reopening it puts them back.
      if (input.to === 'COMPLETED' || before.status === 'COMPLETED') await this.stock.syncJob(tx, id);
    });
    return this.get(id);
  }

  async remove(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.job.findFirst({ where: { id, deletedAt: null } });
      if (!before) throw new NotFoundException('Job not found');
      if (!DELETABLE_JOB_STATUSES.includes(before.status)) {
        throw new ConflictException('Only quotes and cancelled jobs can be deleted. Cancel the job instead.');
      }
      const row = await tx.job.update({ where: { id }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'Job', entityId: id, action: 'delete', before, after: row, locationId: before.locationId });
    });
  }

  async restore(id: string): Promise<JobDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.job.findFirst({ where: { id } });
      if (!before) throw new NotFoundException('Job not found');
      if (!before.deletedAt) throw new ConflictException('This job is not deleted');
      const row = await tx.job.update({ where: { id }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'Job', entityId: id, action: 'restore', before, after: row, locationId: before.locationId });
    });
    return this.get(id);
  }

  /**
   * Moves a job to another shop (owner only), with its open invoice and any payment made only for
   * that invoice. A payment that also paid other invoices stays where it was received; paying
   * another shop's invoice is allowed for the owner anyway. Void invoices and payments stay too:
   * they are that shop's history. Refused when parts were taken from the old shop's stock (they
   * left that shop's shelf) or when the invoice or payment is already in QuickBooks.
   */
  async move(id: string, input: JobMoveInput): Promise<JobDto> {
    const auth = requireAuth();
    const by = auth.actingUserId ?? auth.userId;
    await this.prisma.db.$transaction(async (tx) => {
      await lockRows(tx, 'jobs', [id]);
      const before = await tx.job.findFirst({
        where: { id, deletedAt: null },
        include: { location: { select: { name: true } }, invoices: { where: { status: { not: 'VOID' } }, include: { allocations: true } } },
      });
      if (!before) throw new NotFoundException('Job not found');
      const target = await tx.location.findFirst({ where: { id: input.locationId, deletedAt: null }, select: { id: true, name: true } });
      if (!target) throw new BadRequestException('That shop was not found');
      if (target.id === before.locationId) throw new ConflictException(`The job is already at ${target.name}`);
      if (auth.scopeLocationIds !== 'ALL') throw new BadRequestException('To move a job to another shop, switch to “All locations” first');

      const used = new Map<string, number>();
      for (const m of await tx.stockMovement.findMany({ where: { jobId: id }, select: { itemId: true, quantity: true } })) {
        used.set(m.itemId, (used.get(m.itemId) ?? 0) + quantityToMilli(m.quantity.toString()));
      }
      if ([...used.values()].some((q) => q !== 0)) {
        throw new ConflictException(
          `Parts for this job were taken from ${before.location.name}'s stock. Reopen the job so they go back on the shelf, then move it.`,
        );
      }

      const invoices = before.invoices;
      const invoiceIds = invoices.map((i) => i.id);
      if (invoiceIds.length) await lockRows(tx, 'invoices', invoiceIds);
      const paymentIds = [...new Set(invoices.flatMap((i) => i.allocations.map((a) => a.paymentId)))];
      // Void payments keep their allocations; like void invoices, they stay where they are.
      const payments = await tx.payment.findMany({ where: { id: { in: paymentIds }, voidedAt: null }, include: { allocations: true } });
      const moving = payments.filter((p) => p.allocations.every((a) => invoiceIds.includes(a.invoiceId)));
      if (moving.length) await lockRows(tx, 'payments', moving.map((p) => p.id));

      const inQuickBooks = await tx.quickBooksSync.findFirst({
        where: { entityId: { in: [...invoiceIds, ...moving.map((p) => p.id)] }, status: { not: 'SKIPPED' } },
        select: { entityType: true, entityId: true },
      });
      if (inQuickBooks) {
        const what = inQuickBooks.entityType === 'Invoice' ? `Invoice #${invoices.find((i) => i.id === inQuickBooks.entityId)?.number}` : 'A payment for it';
        throw new ConflictException(`${what} is already in QuickBooks under ${before.location.name}, so the job can't be moved.`);
      }

      // The person assigned stays only if they also work at the new shop.
      let assignedUserId = before.assignedUserId;
      if (assignedUserId) {
        const works = await tx.userLocation.findFirst({ where: { userId: assignedUserId, locationId: target.id }, select: { userId: true } });
        if (!works) assignedUserId = null;
      }

      await tx.job.update({ where: { id }, data: { locationId: target.id, assignedUserId } });
      if (invoiceIds.length) await tx.invoice.updateMany({ where: { id: { in: invoiceIds } }, data: { locationId: target.id } });
      if (moving.length) await tx.payment.updateMany({ where: { id: { in: moving.map((p) => p.id) } }, data: { locationId: target.id } });
      await tx.jobNote.create({
        data: { jobId: id, authorId: by, body: `Moved from ${before.location.name} to ${target.name}: ${input.reason}` },
      });

      // Shop names, not ids, so the activity log reads plainly. Recorded under both shops, so each
      // one's activity shows the job leaving or arriving.
      const fromShop = { shop: before.location.name };
      const toShop = {
        shop: target.name,
        reason: input.reason,
        ...(before.assignedUserId && !assignedUserId ? { assignedTo: `nobody (they don't work at ${target.name})` } : {}),
      };
      for (const locationId of [before.locationId, target.id]) {
        await this.audit.record(tx, { entityType: 'Job', entityId: id, action: 'move', before: fromShop, after: toShop, locationId });
      }
      for (const inv of invoices) {
        await this.audit.record(tx, { entityType: 'Invoice', entityId: inv.id, action: 'move', before: fromShop, after: { shop: target.name, reason: input.reason }, locationId: target.id });
      }
      for (const p of moving) {
        await this.audit.record(tx, { entityType: 'Payment', entityId: p.id, action: 'move', before: fromShop, after: { shop: target.name, reason: input.reason }, locationId: target.id });
      }
    });
    return this.get(id);
  }

  async addNote(jobId: string, body: string): Promise<JobNoteDto> {
    const auth = requireAuth();
    return this.prisma.db.$transaction(async (tx) => {
      const job = await tx.job.findFirst({ where: { id: jobId, deletedAt: null }, select: { id: true, locationId: true } });
      if (!job) throw new NotFoundException('Job not found');
      const authorId = auth.actingUserId ?? auth.userId;
      const note = await tx.jobNote.create({ data: { jobId, authorId, body } });
      await this.audit.record(tx, { entityType: 'JobNote', entityId: note.id, action: 'create', after: note, locationId: job.locationId });
      const author = await tx.user.findFirst({ where: { id: authorId }, select: { id: true, name: true } });
      return { id: note.id, body: note.body, author, createdAt: note.createdAt.toISOString() };
    });
  }

  async removeNote(jobId: string, noteId: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const note = await tx.jobNote.findFirst({ where: { id: noteId, jobId, deletedAt: null }, include: { job: { select: { locationId: true } } } });
      if (!note) throw new NotFoundException('Note not found');
      const { job, ...before } = note;
      const row = await tx.jobNote.update({ where: { id: noteId }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'JobNote', entityId: noteId, action: 'delete', before, after: row, locationId: job.locationId });
    });
  }

  async restoreNote(jobId: string, noteId: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const note = await tx.jobNote.findFirst({ where: { id: noteId, jobId, deletedAt: { not: null } }, include: { job: { select: { locationId: true } } } });
      if (!note) throw new NotFoundException('Deleted note not found');
      const { job, ...before } = note;
      const row = await tx.jobNote.update({ where: { id: noteId }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'JobNote', entityId: noteId, action: 'restore', before, after: row, locationId: job.locationId });
    });
  }

  // ───────────── Photos

  /**
   * Saves the file first, then the database row (in one transaction with the audit entry).
   * If the database step fails the file is removed again, so no orphan stays behind.
   */
  async addPhoto(jobId: string, file: UploadedPhoto | undefined, caption: string | null | undefined): Promise<JobPhotoDto> {
    if (!file?.buffer?.length) throw new BadRequestException('Choose a photo to upload');
    const kind = sniffImage(file.buffer);
    if (!kind) throw new BadRequestException('Only JPEG, PNG, WebP or HEIC photos can be uploaded');
    const auth = requireAuth();
    const job = await this.prisma.db.job.findFirst({ where: { id: jobId, deletedAt: null }, select: { id: true, locationId: true } });
    if (!job) throw new NotFoundException('Job not found');

    const key = `jobs/${jobId}/${randomUUID()}.${kind.ext}`;
    await this.storage.put(key, file.buffer, kind.mime);
    try {
      return await this.prisma.db.$transaction(async (tx) => {
        const count = await tx.jobPhoto.count({ where: { jobId, deletedAt: null } });
        if (count >= PHOTO_MAX_PER_JOB) throw new ConflictException(`A job can have up to ${PHOTO_MAX_PER_JOB} photos`);
        const uploadedById = auth.actingUserId ?? auth.userId;
        const fileName = (file.originalname || `photo.${kind.ext}`).replace(/[\\/\r\n"]/g, '_').slice(0, 200);
        const photo = await tx.jobPhoto.create({
          data: { jobId, storageKey: key, fileName, mimeType: kind.mime, sizeBytes: file.size, caption: caption ?? null, uploadedById },
        });
        await this.audit.record(tx, { entityType: 'JobPhoto', entityId: photo.id, action: 'create', after: photo, locationId: job.locationId });
        const who = await tx.user.findFirst({ where: { id: uploadedById }, select: { id: true, name: true } });
        return toPhotoDto(photo, who);
      });
    } catch (e) {
      await this.storage.remove(key).catch(() => undefined);
      throw e;
    }
  }

  async getPhoto(jobId: string, photoId: string): Promise<{ data: Buffer; mimeType: string; fileName: string }> {
    // The scoped client hides photos of jobs at other locations.
    const photo = await this.prisma.db.jobPhoto.findFirst({ where: { id: photoId, jobId, deletedAt: null } });
    if (!photo) throw new NotFoundException('Photo not found');
    const data = await this.storage.get(photo.storageKey);
    if (!data) throw new NotFoundException('The photo file is missing');
    return { data, mimeType: photo.mimeType, fileName: photo.fileName };
  }

  /** Soft delete: the row and the file stay, so the photo can be recovered from the audit trail. */
  async removePhoto(jobId: string, photoId: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const photo = await tx.jobPhoto.findFirst({
        where: { id: photoId, jobId, deletedAt: null },
        include: { job: { select: { locationId: true } } },
      });
      if (!photo) throw new NotFoundException('Photo not found');
      const { job, ...before } = photo;
      const row = await tx.jobPhoto.update({ where: { id: photoId }, data: { deletedAt: new Date() } });
      await this.audit.record(tx, { entityType: 'JobPhoto', entityId: photoId, action: 'delete', before, after: row, locationId: job.locationId });
    });
  }

  /** The file is kept when a photo is deleted, so it comes back as it was. */
  async restorePhoto(jobId: string, photoId: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const photo = await tx.jobPhoto.findFirst({
        where: { id: photoId, jobId, deletedAt: { not: null } },
        include: { job: { select: { locationId: true } } },
      });
      if (!photo) throw new NotFoundException('Deleted photo not found');
      const count = await tx.jobPhoto.count({ where: { jobId, deletedAt: null } });
      if (count >= PHOTO_MAX_PER_JOB) throw new ConflictException(`A job can have up to ${PHOTO_MAX_PER_JOB} photos. Delete one first.`);
      const { job, ...before } = photo;
      const row = await tx.jobPhoto.update({ where: { id: photoId }, data: { deletedAt: null } });
      await this.audit.record(tx, { entityType: 'JobPhoto', entityId: photoId, action: 'restore', before, after: row, locationId: job.locationId });
    });
  }

  // ───────────── helpers

  private async loadCustomer(tx: Tx, id: string) {
    const c = await tx.customer.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, priceTierId: true, taxExempt: true, gstNumber: true },
    });
    if (!c) throw new BadRequestException('That customer does not exist');
    return c;
  }

  private async checkVehicle(tx: Tx, customerId: string, vehicleId: string): Promise<void> {
    const v = await tx.vehicle.findFirst({ where: { id: vehicleId, customerId, deletedAt: null }, select: { id: true } });
    if (!v) throw new BadRequestException('That vehicle does not belong to this customer');
  }

  private async checkAssignee(tx: Tx, userId: string, locationId: string): Promise<void> {
    const u = await tx.user.findFirst({
      where: { id: userId, deletedAt: null, isActive: true, role: { in: [...PIN_ROLES] }, locations: { some: { locationId } } },
      select: { id: true },
    });
    if (!u) throw new BadRequestException("That person does not work at this job's location");
  }

  /** Price level (given, the customer's, or the default) and the location's tax rate, snapshotted onto lines. */
  private async pricing(tx: Tx, locationId: string, tierId: string | null | undefined, taxExempt: boolean): Promise<PricingContext> {
    let priceTierId: string | null = null;
    if (tierId) {
      const t = await tx.priceTier.findFirst({ where: { id: tierId, deletedAt: null }, select: { id: true } });
      if (!t) throw new BadRequestException('That price level does not exist');
      priceTierId = t.id;
    } else {
      priceTierId = (await tx.priceTier.findFirst({ where: { isDefault: true, deletedAt: null }, select: { id: true } }))?.id ?? null;
    }
    const location = await tx.location.findFirst({ where: { id: locationId }, include: { defaultTaxRate: true } });
    // The scoped client hides locations this user does not work at.
    if (!location) throw new ForbiddenException('You do not have access to this location');
    const rate = location.defaultTaxRate.isActive ? location.defaultTaxRate : null;
    return { priceTierId, taxRateBps: rate?.rateBps ?? 0, taxCode: rate?.code ?? null, taxExempt };
  }

  private async buildLines(tx: Tx, input: JobLineInput[], p: PricingContext): Promise<Omit<Prisma.JobLineCreateManyInput, 'jobId'>[]> {
    const ids = [...new Set(input.map((l) => l.catalogItemId).filter((v): v is string => !!v))];
    const items = ids.length
      ? await tx.catalogItem.findMany({ where: { id: { in: ids } }, include: { prices: { select: { priceTierId: true, priceCents: true } } } })
      : [];
    const byId = new Map(items.map((i) => [i.id, i]));
    return input.map((l, index) => {
      const item = l.catalogItemId ? byId.get(l.catalogItemId) : undefined;
      if (l.catalogItemId && !item) throw new BadRequestException(`Line ${index + 1}: that item is not on the price list`);
      if (item && item.deletedAt && l.unitPriceCents === undefined) {
        throw new BadRequestException(`Line ${index + 1}: ${item.code} was removed from the price list`);
      }
      const unitPriceCents = l.unitPriceCents ?? priceForTier(item!, p.priceTierId);
      const taxable = (l.taxable ?? item?.taxable ?? true) && !p.taxExempt;
      const taxRateBps = taxable ? p.taxRateBps : 0;
      const quantity = String(l.quantity);
      // Checked before the maths: a huge line would overflow it rather than give a clear message.
      if ((quantityToMilli(quantity) / 1000) * unitPriceCents > JOB_MAX_TOTAL_CENTS) {
        throw new BadRequestException(`Line ${index + 1}: the amount is more than ${formatCents(JOB_MAX_TOTAL_CENTS)}`);
      }
      const amounts = calculateLine({ quantity, unitPriceCents, taxable, taxRateBps });
      return {
        sortOrder: index,
        catalogItemId: item?.id ?? null,
        kind: l.kind ?? item!.kind,
        code: l.code !== undefined ? l.code : (item?.code ?? null),
        description: l.description || item!.name,
        quantity: new Prisma.Decimal(quantity),
        unitPriceCents,
        taxable,
        taxCode: taxable ? p.taxCode : null,
        taxRateBps,
        ...amounts,
      };
    });
  }

  private async toDetail(j: DetailRow): Promise<JobDto> {
    const auth = requireAuth();
    const userIds = [
      ...new Set([
        j.createdById,
        ...j.notes.map((n) => n.authorId),
        ...j.photos.map((p) => p.uploadedById),
        ...j.statusChanges.map((s) => s.changedById),
      ]),
    ];
    // Names only; the scoped client hides staff from other locations, who show as "someone".
    const users = await this.prisma.db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } });
    const who = (id: string) => users.find((u) => u.id === id) ?? null;
    const canWrite = auth.permissions.has('jobs.write');
    return {
      ...toSummary(j),
      vehicleId: j.vehicleId,
      vehicleVin: j.vehicle?.vin ?? null,
      vehiclePlate: j.vehicle?.licensePlate ?? null,
      customerPhone: j.customer.phone,
      customerEmail: j.customer.email,
      customerTaxExempt: j.customer.taxExempt,
      customerPoRequired: j.customer.poRequired,
      priceTierId: j.priceTierId,
      priceTierName: j.priceTier?.name ?? null,
      customerGstNumber: j.customerGstNumber,
      customerNotes: j.customerNotes,
      isDropOff: j.isDropOff,
      quoteExpiresAt: j.quoteExpiresAt?.toISOString() ?? null,
      startedAt: j.startedAt?.toISOString() ?? null,
      completedAt: j.completedAt?.toISOString() ?? null,
      cancelledAt: j.cancelledAt?.toISOString() ?? null,
      cancelReason: j.cancelReason,
      subtotalCents: j.subtotalCents,
      taxCents: j.taxCents,
      lines: j.lines.map((l) => ({
        id: l.id,
        sortOrder: l.sortOrder,
        catalogItemId: l.catalogItemId,
        kind: l.kind,
        code: l.code,
        description: l.description,
        quantity: l.quantity.toString(),
        unitPriceCents: l.unitPriceCents,
        taxable: l.taxable,
        taxCode: l.taxCode,
        taxRateBps: l.taxRateBps,
        lineSubtotalCents: l.lineSubtotalCents,
        lineTaxCents: l.lineTaxCents,
        lineTotalCents: l.lineTotalCents,
      })),
      notes: j.notes.map((n) => ({ id: n.id, body: n.body, author: who(n.authorId), createdAt: n.createdAt.toISOString() })),
      photos: j.photos.map((p) => toPhotoDto(p, who(p.uploadedById))),
      statusChanges: j.statusChanges.map((s) => ({
        id: s.id,
        fromStatus: s.fromStatus,
        toStatus: s.toStatus,
        reason: s.reason,
        changedBy: who(s.changedById),
        changedAt: s.changedAt.toISOString(),
      })),
      allowedTransitions: canWrite && !j.deletedAt ? [...JOB_TRANSITIONS[j.status]] : [],
      canEdit: canWrite && !j.deletedAt && EDITABLE_JOB_STATUSES.includes(j.status),
      canDelete: canWrite && !j.deletedAt && DELETABLE_JOB_STATUSES.includes(j.status),
      createdBy: who(j.createdById),
      updatedAt: j.updatedAt.toISOString(),
      invoice: j.invoices[0] ?? null,
      partsOnOrder: await this.orders.forJob(j.id),
      canInvoice:
        auth.permissions.has('invoices.write') &&
        !j.deletedAt &&
        j.status === 'COMPLETED' &&
        j.lines.length > 0 &&
        !(j.customer.poRequired && !j.poNumber) &&
        !j.invoices[0],
    };
  }
}
