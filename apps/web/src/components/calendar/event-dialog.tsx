'use client';

import { formatCents, type CalendarEventDetailDto, type JobStatus } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { CarFront, KeyRound, Mail, Phone, ReceiptText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Select } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useCalendarEvent, useCalendarStaff, useReschedule } from './use-calendar';

const STATUS_LABEL: Record<JobStatus, string> = {
  QUOTE: 'Quote',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  INVOICED: 'Invoiced',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
};
const STATUS_TONE: Record<JobStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  QUOTE: 'warning',
  SCHEDULED: 'primary',
  IN_PROGRESS: 'primary',
  COMPLETED: 'success',
  INVOICED: 'success',
  PAID: 'success',
  CANCELLED: 'danger',
};

interface Form {
  date: string;
  start: string;
  end: string;
  assignedUserId: string;
  isDropOff: boolean;
}

function toForm(e: CalendarEventDetailDto, zone: string): Form {
  const s = DateTime.fromISO(e.start, { zone });
  const en = DateTime.fromISO(e.end, { zone });
  return {
    date: s.toISODate()!,
    start: s.toFormat('HH:mm'),
    end: en.toFormat('HH:mm'),
    assignedUserId: e.assignedUser?.id ?? '',
    isDropOff: e.isDropOff,
  };
}

export function EventDialog({
  id,
  timeZone,
  onClose,
  onSaved,
}: {
  id: string | null;
  timeZone: string;
  onClose: () => void;
  onSaved: (text: string) => void;
}) {
  const detail = useCalendarEvent(id);
  const staff = useCalendarStaff();
  const reschedule = useReschedule();
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState<string | null>(null);
  const e = detail.data;

  useEffect(() => {
    setError(null);
    setForm(e && e.id === id ? toForm(e, timeZone) : null);
  }, [e, id, timeZone]);

  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-CA', { timeZone, ...opts }).format(new Date(iso));

  const save = () => {
    if (!e || !form) return;
    const start = DateTime.fromISO(`${form.date}T${form.start}`, { zone: timeZone });
    const end = DateTime.fromISO(`${form.date}T${form.end}`, { zone: timeZone });
    if (!start.isValid || !end.isValid) return setError('Enter a valid date and time');
    if (end <= start) return setError('End time must be after the start time');
    reschedule.mutate(
      {
        id: e.id,
        scheduledStart: start.toUTC().toISO()!,
        scheduledEnd: end.toUTC().toISO()!,
        assignedUserId: form.assignedUserId || null,
        isDropOff: form.isDropOff,
      },
      {
        onSuccess: () => {
          onSaved(`#${e.number} updated`);
          onClose();
        },
        onError: (err) => setError(errorMessage(err)),
      },
    );
  };

  // Only people who work at this job's location can be booked on it.
  const bookable = (staff.data ?? []).filter((s) => !e || s.locationIds.includes(e.locationId));

  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      {id && (
        <DialogContent
          title={e ? `#${e.number} · ${e.customerName}` : 'Appointment'}
          description={e ? `${fmt(e.start, { weekday: 'long', month: 'long', day: 'numeric' })}, ${fmt(e.start, { hour: 'numeric', minute: '2-digit' })} – ${fmt(e.end, { hour: 'numeric', minute: '2-digit' })}` : undefined}
          className="sm:max-w-2xl"
        >
          {detail.isPending && <p className="text-muted">Loading…</p>}
          {detail.isError && <Alert>{errorMessage(detail.error)}</Alert>}
          {e && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={STATUS_TONE[e.status]}>{STATUS_LABEL[e.status]}</Badge>
                {e.isDropOff && (
                  <Badge>
                    <KeyRound className="mr-1 size-3" /> Drop-off
                  </Badge>
                )}
                <Badge>{e.customerType === 'BUSINESS' ? 'Business account' : 'Retail'}</Badge>
                {e.poNumber && <Badge>PO {e.poNumber}</Badge>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-lg bg-surface-2 p-4 text-sm">
                  <h3 className="mb-2 font-semibold">Customer</h3>
                  <p className="font-medium">{e.customerName}</p>
                  {e.customerPhone && (
                    <a href={`tel:${e.customerPhone}`} className="mt-1 flex min-h-9 items-center gap-2 text-primary">
                      <Phone className="size-4" /> {e.customerPhone}
                    </a>
                  )}
                  {e.customerEmail && (
                    <a href={`mailto:${e.customerEmail}`} className="flex min-h-9 items-center gap-2 break-all text-primary">
                      <Mail className="size-4" /> {e.customerEmail}
                    </a>
                  )}
                </section>
                <section className="rounded-lg bg-surface-2 p-4 text-sm">
                  <h3 className="mb-2 font-semibold">Vehicle</h3>
                  <p className="flex items-center gap-2 font-medium">
                    <CarFront className="size-4" /> {e.vehicle ?? 'Not recorded'}
                  </p>
                  {e.vin && <p className="mt-1 font-mono text-xs">VIN {e.vin}</p>}
                  {e.licensePlate && <p className="text-muted">Plate {e.licensePlate}</p>}
                </section>
              </div>

              <section>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <ReceiptText className="size-4" /> Work
                </h3>
                <ul className="divide-y divide-border rounded-lg border border-border text-sm">
                  {e.lines.map((l) => (
                    <li key={l.id} className="flex items-center gap-3 px-3 py-2">
                      <span className="flex-1">
                        {l.description}
                        {l.code && <span className="ml-2 text-xs text-muted">{l.code}</span>}
                      </span>
                      {Number(l.quantity) !== 1 && <span className="text-muted">× {Number(l.quantity)}</span>}
                      <span className="tabular-nums">{formatCents(l.lineTotalCents)}</span>
                    </li>
                  ))}
                  <li className="flex justify-between px-3 py-2 text-muted">
                    <span>GST</span>
                    <span className="tabular-nums">{formatCents(e.taxCents)}</span>
                  </li>
                  <li className="flex justify-between px-3 py-2 font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">{formatCents(e.totalCents)}</span>
                  </li>
                </ul>
              </section>

              {e.notes.length > 0 && (
                <section className="text-sm">
                  <h3 className="mb-2 font-semibold">Notes</h3>
                  {e.notes.map((n) => (
                    <p key={n.id} className="rounded-lg bg-warning-soft px-3 py-2">
                      {n.body}
                    </p>
                  ))}
                </section>
              )}

              {e.canReschedule && form ? (
                <section className="flex flex-col gap-4 border-t border-border pt-5">
                  <h3 className="text-sm font-semibold">Schedule</h3>
                  {error && <Alert>{error}</Alert>}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Date" htmlFor="date">
                      <Input id="date" type="date" value={form.date} onChange={(ev) => setForm({ ...form, date: ev.target.value })} />
                    </Field>
                    <Field label="Start" htmlFor="start">
                      <Input id="start" type="time" step={900} value={form.start} onChange={(ev) => setForm({ ...form, start: ev.target.value })} />
                    </Field>
                    <Field label="End" htmlFor="end">
                      <Input id="end" type="time" step={900} value={form.end} onChange={(ev) => setForm({ ...form, end: ev.target.value })} />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                    <Field label="Technician" htmlFor="tech">
                      <Select id="tech" value={form.assignedUserId} onChange={(ev) => setForm({ ...form, assignedUserId: ev.target.value })}>
                        <option value="">Unassigned</option>
                        {bookable.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Checkbox
                      label="Drop-off (customer leaves the vehicle)"
                      checked={form.isDropOff}
                      onChange={(ev) => setForm({ ...form, isDropOff: ev.target.checked })}
                    />
                  </div>
                  <Button onClick={save} disabled={reschedule.isPending}>
                    {reschedule.isPending ? 'Saving…' : 'Save changes'}
                  </Button>
                </section>
              ) : (
                <p className="border-t border-border pt-4 text-sm text-muted">
                  {e.assignedUser ? `Technician: ${e.assignedUser.name}. ` : ''}
                  {['COMPLETED', 'INVOICED', 'PAID'].includes(e.status)
                    ? 'This job is finished, so its time can no longer be changed.'
                    : 'You can view this appointment but not change it.'}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
