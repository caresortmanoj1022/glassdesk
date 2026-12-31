'use client';

import { formatCents, formatQuantity, JOB_STATUS_LABELS, PHOTO_MAX_BYTES, PHOTO_MAX_PER_JOB, type InvoiceDto, type JobDto, type JobStatus } from '@glassdesk/shared';
import { useQueryClient } from '@tanstack/react-query';
import { DateTime } from 'luxon';
import { ArrowLeft, ArrowRightLeft, Camera, ReceiptText, CalendarClock, CarFront, KeyRound, Mail, Pencil, Phone, RotateCcw, Trash2, Truck, User } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { JobEditor } from '@/components/jobs/job-editor';
import { OrderStatusBadge } from '@/components/purchasing/order-status';
import { day } from '@/components/purchasing/use-purchasing';
import { qty } from '@/components/stock/use-stock';
import { JobStatusBadge } from '@/components/jobs/status-badge';
import { useInvoiceMutation } from '@/components/invoices/use-invoices';
import { jobKeys, useJob, useJobMutation } from '@/components/jobs/use-jobs';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { formatDateTime } from '@/lib/utils';
import { DATE, DATE_TIME, WEEKDAY_DATE_TIME } from '@/lib/dates';

/** Button wording for each move, from the person's point of view. */
const ACTION: Record<JobStatus, string> = {
  QUOTE: 'Back to quote',
  SCHEDULED: 'Mark scheduled',
  IN_PROGRESS: 'Start work',
  COMPLETED: 'Complete job',
  INVOICED: 'Invoice',
  PAID: 'Paid',
  CANCELLED: 'Cancel job',
};

function actionLabel(from: JobStatus, to: JobStatus): string {
  if (to === 'IN_PROGRESS' && from === 'COMPLETED') return 'Reopen';
  if (to === 'SCHEDULED' && from === 'IN_PROGRESS') return 'Back to scheduled';
  if (to === 'QUOTE' && from === 'CANCELLED') return 'Reopen as quote';
  return ACTION[to];
}

function NotesCard({ job }: { job: JobDto }) {
  const [body, setBody] = useState('');
  const add = useJobMutation((text: string) => api.post(`/jobs/${job.id}/notes`, { body: text }));
  const remove = useJobMutation((noteId: string) => api.delete(`/jobs/${job.id}/notes/${noteId}`));
  const me = useMe().data;
  const myId = me?.actingUser?.id ?? me?.user.id;
  const canWrite = !!me?.permissions.includes('jobs.write') && !job.deletedAt;
  const zone = me?.locations.find((l) => l.id === job.locationId)?.timezone;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shop notes</CardTitle>
        <p className="text-sm text-muted">Only staff see these.</p>
      </CardHeader>
      <CardBody className="flex flex-col gap-3">
        {canWrite && (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (body.trim()) add.mutate(body, { onSuccess: () => setBody('') });
            }}
          >
            <Field label="Add a note" htmlFor="note-body">
              <textarea
                id="note-body"
                rows={2}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
              />
            </Field>
            {add.isError && <Alert>{errorMessage(add.error)}</Alert>}
            <Button type="submit" variant="secondary" className="self-end" disabled={add.isPending || !body.trim()}>
              Add note
            </Button>
          </form>
        )}
        {remove.isError && <Alert>{errorMessage(remove.error)}</Alert>}
        {job.notes.length === 0 && <p className="text-sm text-muted">No notes yet.</p>}
        {job.notes.map((n) => (
          <div key={n.id} className="flex items-start gap-2 border-t border-border pt-3" data-testid="job-note">
            <div className="min-w-0 flex-1">
              <p className="text-sm whitespace-pre-line">{n.body}</p>
              <p className="mt-1 text-xs text-muted">
                {n.author?.name ?? 'Someone'} · {formatDateTime(n.createdAt, zone)}
              </p>
            </div>
            {canWrite && n.author?.id === myId && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete note"
                disabled={remove.isPending}
                onClick={() => confirm('Delete this note? It can be restored from Deleted items.') && remove.mutate(n.id)}
              >
                <Trash2 />
              </Button>
            )}
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

function PhotosCard({ job }: { job: JobDto }) {
  const input = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<JobDto['photos'][number] | null>(null);
  const upload = useJobMutation(async (files: File[]) => {
    for (const f of files) {
      const form = new FormData();
      form.append('file', f);
      if (caption.trim()) form.append('caption', caption.trim());
      await api.upload(`/jobs/${job.id}/photos`, form);
    }
  });
  const remove = useJobMutation((photoId: string) => api.delete(`/jobs/${job.id}/photos/${photoId}`));
  const me = useMe().data;
  const canWrite = !!me?.permissions.includes('jobs.write') && !job.deletedAt;
  const zone = me?.locations.find((l) => l.id === job.locationId)?.timezone;
  const qc = useQueryClient();
  const full = job.photos.length >= PHOTO_MAX_PER_JOB;

  function pick(list: FileList | null) {
    setError(null);
    const files = Array.from(list ?? []);
    if (input.current) input.current.value = '';
    if (!files.length) return;
    const big = files.find((f) => f.size > PHOTO_MAX_BYTES);
    if (big) return setError(`${big.name} is larger than ${PHOTO_MAX_BYTES / 1024 / 1024} MB.`);
    if (job.photos.length + files.length > PHOTO_MAX_PER_JOB) return setError(`A job can hold up to ${PHOTO_MAX_PER_JOB} photos.`);
    upload.mutate(files, {
      onSuccess: () => setCaption(''),
      onError: (e) => {
        setError(errorMessage(e));
        // Photos uploaded before the one that failed are saved; show them.
        void qc.invalidateQueries({ queryKey: jobKeys.all });
      },
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Photos</CardTitle>
        <p className="text-sm text-muted">Before and after shots, damage, VIN plate.</p>
      </CardHeader>
      <CardBody className="flex flex-col gap-3">
        {canWrite && !full && (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Field label="Caption (optional)" htmlFor="photo-caption" className="flex-1">
              <input
                id="photo-caption"
                value={caption}
                maxLength={200}
                onChange={(e) => setCaption(e.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-base sm:text-sm"
              />
            </Field>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              multiple
              hidden
              data-testid="photo-input"
              onChange={(e) => pick(e.target.files)}
            />
            <Button type="button" onClick={() => input.current?.click()} disabled={upload.isPending}>
              <Camera /> {upload.isPending ? 'Uploading…' : 'Add photos'}
            </Button>
          </div>
        )}
        {error && <Alert>{error}</Alert>}
        {job.photos.length === 0 && <p className="text-sm text-muted">No photos yet.</p>}
        {job.photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {job.photos.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setOpen(p)}
                className="relative aspect-square overflow-hidden rounded-lg border border-border bg-bg"
                data-testid="job-photo"
              >
                <img src={p.url} alt={p.caption ?? p.fileName} loading="lazy" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </CardBody>
      <Dialog
        open={!!open}
        onOpenChange={(o) => {
          if (!o) setOpen(null);
          remove.reset();
        }}
      >
        <DialogContent title={open?.caption ?? 'Photo'}>
          {open && (
            <div className="flex flex-col gap-3">
              <img src={open.url} alt={open.caption ?? open.fileName} className="max-h-[70vh] w-full rounded-lg object-contain" />
              <p className="text-xs text-muted">
                {open.uploadedBy?.name ?? 'Someone'} · {formatDateTime(open.createdAt, zone)}
              </p>
              {remove.isError && <Alert>{errorMessage(remove.error)}</Alert>}
              {canWrite && (
                <Button
                  variant="secondary"
                  className="self-end"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(open.id, { onSuccess: () => setOpen(null) })}
                >
                  <Trash2 /> Delete photo
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/** Parts ordered from suppliers for this job. No costs: technicians see this too. */
function PartsOnOrderCard({ job }: { job: JobDto }) {
  const me = useMe().data;
  const canOrder = !!me?.permissions.includes('purchasing.write') && !job.deletedAt && job.status !== 'CANCELLED';
  const canOpen = !!me?.permissions.includes('purchasing.read');
  if (job.partsOnOrder.length === 0 && !canOrder) return null;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>Parts on order</CardTitle>
        {canOrder && (
          <Button variant="secondary" size="sm" asChild>
            <Link href={`/ordering/new?jobId=${job.id}`}>
              <Truck /> Order parts
            </Link>
          </Button>
        )}
      </CardHeader>
      <div className="divide-y divide-border">
        {job.partsOnOrder.map((p, i) => {
          const body = (
            <>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{p.code}</span>
                  <OrderStatusBadge status={p.status} />
                </span>
                <span className="block truncate text-sm text-muted">
                  {[p.name, `order #${p.orderNumber} from ${p.supplierName}`, p.expectedDate && p.received < p.quantity ? `expected ${day(p.expectedDate)}` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
              <span className="text-right text-sm tabular-nums">
                {p.received >= p.quantity ? (
                  <span className="text-success">{qty(p.quantity)} arrived</span>
                ) : (
                  <span>
                    {qty(p.received)} of {qty(p.quantity)} arrived
                  </span>
                )}
              </span>
            </>
          );
          return canOpen ? (
            <Link key={`${p.orderId}-${i}`} href={`/ordering/${p.orderId}`} data-testid="job-part-on-order" className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-surface-2">
              {body}
            </Link>
          ) : (
            <div key={`${p.orderId}-${i}`} data-testid="job-part-on-order" className="flex min-h-14 items-center gap-3 px-5 py-3">
              {body}
            </div>
          );
        })}
        {job.partsOnOrder.length === 0 && <p className="px-5 py-4 text-sm text-muted">Nothing ordered for this job.</p>}
      </div>
    </Card>
  );
}

export default function JobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe().data;
  const job = useJob(id);
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const status = useJobMutation((body: { to: JobStatus; reason?: string }) => api.post<JobDto>(`/jobs/${id}/status`, body));
  const remove = useJobMutation(() => api.delete(`/jobs/${id}`));
  const restore = useJobMutation(() => api.post(`/jobs/${id}/restore`));
  const invoice = useInvoiceMutation(() => api.post<InvoiceDto>(`/jobs/${id}/invoice`, {}));
  const [moving, setMoving] = useState(false);

  if (job.isPending) return <p className="text-muted">Loading…</p>;
  if (job.isError) return <Alert>{errorMessage(job.error)}</Alert>;
  const j = job.data;
  const zone = me?.locations.find((l) => l.id === j.locationId)?.timezone ?? 'America/Edmonton';
  const when = (iso: string | null, fmt = WEEKDAY_DATE_TIME) => (iso ? DateTime.fromISO(iso, { zone }).toFormat(fmt) : null);
  const err = status.error ?? remove.error ?? restore.error ?? invoice.error;

  if (editing) {
    return (
      <>
        <PageTitle j={j} />
        <JobEditor job={j} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />
      </>
    );
  }

  return (
    <>
      <PageTitle j={j} />
      {err && <Alert>{errorMessage(err)}</Alert>}

      <div className="my-4 flex flex-wrap gap-2">
        {j.allowedTransitions
          .filter((t) => t !== 'CANCELLED')
          .map((t) => (
            <Button
              key={t}
              variant={t === 'QUOTE' || (t === 'SCHEDULED' && j.status === 'IN_PROGRESS') || (t === 'IN_PROGRESS' && j.status === 'COMPLETED') ? 'secondary' : 'primary'}
              disabled={status.isPending || (t === 'SCHEDULED' && !j.scheduledStart)}
              title={t === 'SCHEDULED' && !j.scheduledStart ? 'Add a date and time first' : undefined}
              onClick={() => status.mutate({ to: t })}
            >
              {actionLabel(j.status, t)}
            </Button>
          ))}
        {j.canInvoice && (
          <Button
            disabled={invoice.isPending}
            onClick={() =>
              confirm(`Create the invoice for job #${j.number}, ${formatCents(j.totalCents)}? The job can't be edited after this; to change it, void the invoice.`) &&
              invoice.mutate(undefined, { onSuccess: (inv) => router.push(`/invoices/${inv.id}`) })
            }
          >
            <ReceiptText /> Create invoice
          </Button>
        )}
        {j.invoice && me?.permissions.includes('invoices.read') && (
          <Button variant="secondary" asChild>
            <Link href={`/invoices/${j.invoice.id}`}>
              <ReceiptText /> Invoice #{j.invoice.number}
            </Link>
          </Button>
        )}
        {j.canEdit && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil /> Edit
          </Button>
        )}
        {j.allowedTransitions.includes('CANCELLED') && (
          <Button variant="ghost" className="text-danger" onClick={() => setCancelling(true)}>
            Cancel job
          </Button>
        )}
        {j.canDelete && (
          <Button
            variant="ghost"
            onClick={() => confirm(`Delete job #${j.number}? It can be restored later.`) && remove.mutate(undefined, { onSuccess: () => router.push('/jobs') })}
          >
            <Trash2 /> Delete
          </Button>
        )}
        {!j.deletedAt && me?.permissions.includes('jobs.move') && me.locations.length > 1 && (
          <Button variant="ghost" onClick={() => setMoving(true)}>
            <ArrowRightLeft /> Move to another shop
          </Button>
        )}
        {j.deletedAt && me?.permissions.includes('jobs.write') && (
          <Button variant="secondary" onClick={() => restore.mutate(undefined)}>
            <RotateCcw /> Restore
          </Button>
        )}
      </div>

      {j.poMissing && (
        <p className="mb-4 rounded-lg bg-warning-soft px-4 py-3 text-sm">
          {j.customerName} needs a PO number on every invoice. Add it before the job is invoiced.
        </p>
      )}
      {j.status === 'CANCELLED' && j.cancelReason && (
        <p className="mb-4 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">Cancelled: {j.cancelReason}</p>
      )}

      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Work</CardTitle>
            </CardHeader>
            <div className="divide-y divide-border">
              {j.lines.map((l) => (
                <div key={l.id} className="flex items-start gap-3 px-5 py-3" data-testid="job-line">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{l.description}</p>
                    <p className="text-sm text-muted">
                      {[l.code, `${formatQuantity(l.quantity)} × ${formatCents(l.unitPriceCents)}`, l.taxable ? `${l.taxCode ?? 'Tax'} ${l.taxRateBps / 100}%` : 'No GST']
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums">{formatCents(l.lineSubtotalCents)}</span>
                </div>
              ))}
              {j.lines.length === 0 && <p className="px-5 py-6 text-center text-sm text-muted">No work added yet.</p>}
            </div>
            <CardBody className="border-t border-border">
              <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-1 text-sm">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-right tabular-nums">{formatCents(j.subtotalCents)}</dd>
                <dt className="text-muted">GST</dt>
                <dd className="text-right tabular-nums">{formatCents(j.taxCents)}</dd>
                <dt className="font-semibold">Total</dt>
                <dd className="text-right font-semibold tabular-nums" data-testid="job-total">
                  {formatCents(j.totalCents)}
                </dd>
              </dl>
            </CardBody>
          </Card>
          <PartsOnOrderCard job={j} />
          <PhotosCard job={j} />
          <NotesCard job={j} />
        </div>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardBody className="flex flex-col gap-2 text-sm">
              <Link href={`/customers/${j.customerId}`} className="flex min-h-9 pointer-coarse:min-h-11 items-center gap-2 font-medium text-primary">
                <User className="size-4" /> {j.customerName}
              </Link>
              {j.customerPhone && (
                <a href={`tel:${j.customerPhone}`} className="flex min-h-9 pointer-coarse:min-h-11 items-center gap-2 text-primary">
                  <Phone className="size-4" /> {j.customerPhone}
                </a>
              )}
              {j.customerEmail && (
                <a href={`mailto:${j.customerEmail}`} className="flex min-h-9 pointer-coarse:min-h-11 items-center gap-2 break-all text-primary">
                  <Mail className="size-4" /> {j.customerEmail}
                </a>
              )}
              {j.vehicle && (
                <p className="flex items-start gap-2 pt-2">
                  <CarFront className="mt-0.5 size-4 text-muted" />
                  <span>
                    {j.vehicle}
                    {j.vehicleVin && <span className="block font-mono text-xs text-muted">VIN {j.vehicleVin}</span>}
                    {j.vehiclePlate && <span className="block text-xs text-muted">Plate {j.vehiclePlate}</span>}
                  </span>
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Schedule</CardTitle>
            </CardHeader>
            <CardBody className="flex flex-col gap-2 text-sm">
              {j.scheduledStart ? (
                <p className="flex items-center gap-2">
                  <CalendarClock className="size-4 text-muted" />
                  {when(j.scheduledStart)} – {when(j.scheduledEnd, 'h:mm a')}
                </p>
              ) : (
                <p className="text-muted">Not booked yet.</p>
              )}
              <p>Technician: {j.assignedUser?.name ?? 'Unassigned'}</p>
              {j.isDropOff && (
                <p className="flex items-center gap-2">
                  <KeyRound className="size-4 text-muted" /> Drop-off
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardBody>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted">PO number</dt>
                <dd>{j.poNumber ?? (j.customerPoRequired ? <Badge tone="warning">Missing</Badge> : '-')}</dd>
                <dt className="text-muted">Customer GST no.</dt>
                <dd>{j.customerGstNumber ?? '-'}</dd>
                <dt className="text-muted">Price level</dt>
                <dd>{j.priceTierName ?? 'Default'}</dd>
                <dt className="text-muted">Created</dt>
                <dd>
                  {when(j.createdAt, DATE)}
                  {j.createdBy ? ` by ${j.createdBy.name}` : ''}
                </dd>
              </dl>
              {j.customerNotes && <p className="mt-3 border-t border-border pt-3 text-sm whitespace-pre-line">{j.customerNotes}</p>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>History</CardTitle>
              {me?.permissions.includes('audit.read') && (
                <Link href={`/settings/audit?entityType=Job&entityId=${j.id}`} className="inline-flex min-h-11 items-center text-sm text-primary hover:underline">
                  Every change
                </Link>
              )}
            </CardHeader>
            <CardBody>
              <ol className="flex flex-col gap-2 text-sm" data-testid="job-history">
                {j.statusChanges.map((s) => (
                  <li key={s.id}>
                    <span className="font-medium">{JOB_STATUS_LABELS[s.toStatus]}</span>
                    <span className="text-muted">
                      {' '}
                      · {when(s.changedAt, DATE_TIME)}
                      {s.changedBy ? ` · ${s.changedBy.name}` : ''}
                    </span>
                    {s.reason && <span className="block text-muted">{s.reason}</span>}
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        </div>
      </div>

      <Dialog open={cancelling} onOpenChange={setCancelling}>
        {cancelling && (
          <DialogContent title={`Cancel job #${j.number}?`} description="The job stays on record and can be reopened as a quote.">
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                status.mutate({ to: 'CANCELLED', reason }, { onSuccess: () => setCancelling(false) });
              }}
            >
              <Field label="Reason" htmlFor="cancel-reason">
                <textarea
                  id="cancel-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
                />
              </Field>
              {status.isError && <Alert>{errorMessage(status.error)}</Alert>}
              <Button type="submit" variant="danger" disabled={!reason.trim() || status.isPending}>
                Cancel job
              </Button>
            </form>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={moving} onOpenChange={setMoving}>
        {moving && me && <MoveJobDialog job={j} onDone={() => setMoving(false)} />}
      </Dialog>
    </>
  );
}

/** Owner only: move the job (with its open invoice and the payments made only for it) to another shop. */
function MoveJobDialog({ job, onDone }: { job: JobDto; onDone: () => void }) {
  const me = useMe().data!;
  const others = me.locations.filter((l) => l.id !== job.locationId);
  const from = me.locations.find((l) => l.id === job.locationId)?.name ?? 'this shop';
  const [to, setTo] = useState(others.length === 1 ? others[0]!.id : '');
  const [why, setWhy] = useState('');
  const move = useJobMutation((body: { locationId: string; reason: string }) => api.post<JobDto>(`/jobs/${job.id}/move`, body));
  return (
    <DialogContent title={`Move job #${job.number} to another shop?`} description={`It's at ${from} now.`}>
      {me.activeLocationId ? (
        <p className="text-sm">To move a job between shops, switch to “All locations” at the top of the screen first.</p>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            move.mutate({ locationId: to, reason: why }, { onSuccess: onDone });
          }}
        >
          <Field label="Move to" htmlFor="move-to">
            <Select id="move-to" value={to} onChange={(e) => setTo(e.target.value)}>
              {others.length > 1 && <option value="">Choose a shop</option>}
              {others.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Reason" htmlFor="move-reason">
            <textarea
              id="move-reason"
              rows={2}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
            />
          </Field>
          <p className="text-sm text-muted">
            Its open invoice moves too, with any payment made only for it. The person assigned is kept only if they work at the new shop.
          </p>
          {move.isError && <Alert>{errorMessage(move.error)}</Alert>}
          <Button type="submit" disabled={!to || !why.trim() || move.isPending}>
            <ArrowRightLeft /> Move job
          </Button>
        </form>
      )}
    </DialogContent>
  );
}

function PageTitle({ j }: { j: JobDto }) {
  return (
    <>
      <Link href="/jobs" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Jobs
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          #{j.number} · {j.customerName}
        </h1>
        <JobStatusBadge status={j.status} />
        <Badge>{j.locationCode}</Badge>
        {j.deletedAt && <Badge tone="danger">Deleted</Badge>}
      </div>
    </>
  );
}
