'use client';

import {
  bookingOutsideHours,
  calculateLine,
  formatCents,
  formatQuantity,
  ITEM_KIND_LABELS,
  parseDollarsToCents,
  priceForTier,
  quantityToMilli,
  sumLines,
  vehicleLabel,
  type CatalogItemDto,
  type JobDto,
  type ItemKind,
} from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { Building2, Package, Plus, Search, Trash2, User, Wrench, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { centsToInput, useCatalogItems, usePriceLevels, useTaxRates } from '@/components/catalog/use-catalog';
import { useCalendarStaff } from '@/components/calendar/use-calendar';
import { CustomerForm } from '@/components/customers/customer-form';
import { useCustomer, useCustomers } from '@/components/customers/use-customers';
import { VehicleForm } from '@/components/customers/vehicle-form';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan, useLocations, useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { useJobMutation } from './use-jobs';
import { DateField } from '@/components/ui/date-field';

interface LineForm {
  key: string;
  catalogItemId: string | null;
  kind: ItemKind;
  code: string;
  description: string;
  quantity: string;
  price: string;
  taxable: boolean;
}

interface FormState {
  customerId: string;
  vehicleId: string;
  locationId: string;
  priceTierId: string;
  poNumber: string;
  customerGstNumber: string;
  customerNotes: string;
  date: string;
  start: string;
  end: string;
  isDropOff: boolean;
  assignedUserId: string;
  lines: LineForm[];
}

let keySeq = 0;
const newKey = () => `l${++keySeq}`;

function fromJob(job: JobDto, zone: string): FormState {
  const s = job.scheduledStart ? DateTime.fromISO(job.scheduledStart, { zone }) : null;
  const e = job.scheduledEnd ? DateTime.fromISO(job.scheduledEnd, { zone }) : null;
  return {
    customerId: job.customerId,
    vehicleId: job.vehicleId ?? '',
    locationId: job.locationId,
    priceTierId: job.priceTierId ?? '',
    poNumber: job.poNumber ?? '',
    customerGstNumber: job.customerGstNumber ?? '',
    customerNotes: job.customerNotes ?? '',
    date: s?.toISODate() ?? '',
    start: s?.toFormat('HH:mm') ?? '',
    end: e?.toFormat('HH:mm') ?? '',
    isDropOff: job.isDropOff,
    assignedUserId: job.assignedUser?.id ?? '',
    lines: job.lines.map((l) => ({
      key: newKey(),
      catalogItemId: l.catalogItemId,
      kind: l.kind,
      code: l.code ?? '',
      description: l.description,
      quantity: formatQuantity(l.quantity),
      price: centsToInput(l.unitPriceCents),
      taxable: l.taxable,
    })),
  };
}

export interface JobDraft {
  customerId?: string;
  /** Location wall-clock date and times, e.g. 2026-12-14, 09:00, 10:00. */
  date?: string;
  start?: string;
  end?: string;
  assignedUserId?: string;
}

function emptyForm(draft: JobDraft, locationId: string): FormState {
  return {
    customerId: draft.customerId ?? '',
    vehicleId: '',
    locationId,
    priceTierId: '',
    poNumber: '',
    customerGstNumber: '',
    customerNotes: '',
    date: draft.date ?? '',
    start: draft.start ?? '',
    end: draft.end ?? '',
    isDropOff: false,
    assignedUserId: draft.assignedUserId ?? '',
    lines: [],
  };
}

function safeMilli(q: string): number | null {
  try {
    const m = quantityToMilli(q);
    return m > 0 ? m : null;
  } catch {
    return null;
  }
}

function safeCents(p: string): number | null {
  try {
    const c = parseDollarsToCents(p);
    return c >= 0 ? c : null;
  } catch {
    return null;
  }
}

// ───────────── Customer picker

function CustomerPicker({ onPick, onNew }: { onPick: (id: string) => void; onNew?: () => void }) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);
  const results = useCustomers({ q, type: '', includeDeleted: false });
  const rows = (results.data?.pages.flatMap((p) => p.items) ?? []).slice(0, 8);
  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <Input
          type="search"
          aria-label="Find customer"
          placeholder="Search by name, phone, VIN or plate"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="pl-9"
          autoFocus
        />
      </div>
      {q && (
        <div className="divide-y divide-border rounded-lg border border-border">
          {rows.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onPick(c.id)}
              className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface-2"
              data-testid="customer-option"
            >
              {c.type === 'BUSINESS' ? <Building2 className="size-4 text-muted" /> : <User className="size-4 text-muted" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{c.displayName}</span>
                <span className="block truncate text-sm text-muted">{[c.phone, c.city].filter(Boolean).join(' · ')}</span>
              </span>
            </button>
          ))}
          {results.isSuccess && rows.length === 0 && (
            <p className="px-3 py-3 text-sm text-muted">{onNew ? 'No customers match.' : 'No customers match. Add them under Customers first.'}</p>
          )}
        </div>
      )}
      {onNew && (
        <Button variant="secondary" className="self-start" onClick={onNew}>
          <Plus /> New customer
        </Button>
      )}
    </div>
  );
}

// ───────────── Price list picker

function ItemPicker({ priceTierId, onPick }: { priceTierId: string | null; onPick: (item: CatalogItemDto) => void }) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 200);
    return () => clearTimeout(t);
  }, [text]);
  const items = useCatalogItems({ q, kind: '', includeDeleted: false, activeOnly: true });
  const rows = (items.data?.pages.flatMap((p) => p.items) ?? []).slice(0, 12);
  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <Input
          type="search"
          aria-label="Search the price list"
          placeholder="Search services and parts"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="pl-9"
          autoFocus
        />
      </div>
      <div className="max-h-72 divide-y divide-border overflow-y-auto rounded-lg border border-border">
        {rows.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => onPick(i)}
            className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface-2"
            data-testid="item-option"
          >
            {i.kind === 'PART' ? <Package className="size-4 text-muted" /> : <Wrench className="size-4 text-muted" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{i.name}</span>
              <span className="block truncate text-sm text-muted">{i.code}</span>
            </span>
            <span className="text-sm font-medium tabular-nums">{formatCents(priceForTier(i, priceTierId))}</span>
          </button>
        ))}
        {items.isSuccess && rows.length === 0 && <p className="px-3 py-3 text-sm text-muted">Nothing on the price list matches.</p>}
      </div>
    </div>
  );
}

// ───────────── Editor

export function JobEditor({
  job,
  draft = {},
  onSaved,
  onCancel,
}: {
  job?: JobDto;
  draft?: JobDraft;
  onSaved: (job: JobDto) => void;
  onCancel?: () => void;
}) {
  const me = useMe().data!;
  const locations = useLocations();
  const taxRates = useTaxRates();
  const levels = usePriceLevels();
  const staff = useCalendarStaff();
  const firstLocation = me.activeLocationId ?? (me.locations.length === 1 ? me.locations[0]!.id : '');
  const zoneFor = (id: string) => me.locations.find((l) => l.id === id)?.timezone ?? 'America/Edmonton';

  const [f, setF] = useState<FormState>(() =>
    job ? fromJob(job, zoneFor(job.locationId)) : emptyForm(draft, firstLocation),
  );
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState<'customer' | 'vehicle' | null>(null);
  const canAddCustomers = useCan('customers.write');
  const [error, setError] = useState<string | null>(null);
  const customer = useCustomer(f.customerId);
  const c = f.customerId ? customer.data : undefined;

  // A new job takes the customer's price level and GST number.
  useEffect(() => {
    if (!job && c) setF((s) => ({ ...s, priceTierId: s.priceTierId || c.priceTierId || '', customerGstNumber: s.customerGstNumber || c.gstNumber || '' }));
  }, [c, job]);

  const tierId = f.priceTierId || levels.data?.find((l) => l.isDefault)?.id || null;
  const location = locations.data?.find((l) => l.id === f.locationId);
  const rate = taxRates.data?.find((r) => r.id === location?.defaultTaxRateId);
  const taxRateBps = rate?.isActive ? rate.rateBps : 0;
  const exempt = !!c?.taxExempt;

  const totals = useMemo(() => {
    const amounts = f.lines.map((l) => {
      const milli = safeMilli(l.quantity);
      const cents = safeCents(l.price);
      if (milli === null || cents === null) return { lineSubtotalCents: 0, lineTaxCents: 0, lineTotalCents: 0 };
      const taxable = l.taxable && !exempt;
      return calculateLine({ quantity: l.quantity, unitPriceCents: cents, taxable, taxRateBps: taxable ? taxRateBps : 0 });
    });
    return { lines: amounts, ...sumLines(amounts) };
  }, [f.lines, exempt, taxRateBps]);

  const save = useJobMutation((body: object) =>
    job ? api.patch<JobDto>(`/jobs/${job.id}`, body) : api.post<JobDto>('/jobs', body),
  );

  const setLine = (key: string, patch: Partial<LineForm>) =>
    setF((s) => ({ ...s, lines: s.lines.map((l) => (l.key === key ? { ...l, ...patch } : l)) }));

  const addItem = (item: CatalogItemDto) => {
    setF((s) => ({
      ...s,
      lines: [
        ...s.lines,
        {
          key: newKey(),
          catalogItemId: item.id,
          kind: item.kind,
          code: item.code,
          description: item.name,
          quantity: '1',
          price: centsToInput(priceForTier(item, tierId)),
          taxable: item.taxable,
        },
      ],
    }));
    setPicking(false);
  };

  const addCustom = () =>
    setF((s) => ({
      ...s,
      lines: [...s.lines, { key: newKey(), catalogItemId: null, kind: 'SERVICE', code: '', description: '', quantity: '1', price: '', taxable: true }],
    }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!f.customerId) return setError('Choose a customer');
    if (!job && !f.locationId) return setError('Choose the location for this job');
    const zone = zoneFor(f.locationId || job?.locationId || '');
    let scheduledStart: string | null = null;
    let scheduledEnd: string | null = null;
    if (f.date || f.start || f.end) {
      if (!f.date || !f.start || !f.end) return setError('Enter the date, start time and end time, or leave all three empty');
      scheduledStart = DateTime.fromISO(`${f.date}T${f.start}`, { zone }).toUTC().toISO();
      scheduledEnd = DateTime.fromISO(`${f.date}T${f.end}`, { zone }).toUTC().toISO();
      if (!scheduledStart || !scheduledEnd || scheduledEnd <= scheduledStart) return setError('The end time must be after the start time');
      // Same rule as the API: only a start or end that changed must fall inside the shop's hours.
      const shop = me.locations.find((l) => l.id === (f.locationId || job?.locationId));
      const was = (iso: string | null | undefined) => (iso ? Date.parse(iso) : null);
      if (shop) {
        const problem = bookingOutsideHours(shop, new Date(scheduledStart), new Date(scheduledEnd), {
          start: Date.parse(scheduledStart) !== was(job?.scheduledStart),
          end: Date.parse(scheduledEnd) !== was(job?.scheduledEnd),
        });
        if (problem) return setError(problem);
      }
    }
    const lines = [];
    for (const [i, l] of f.lines.entries()) {
      const cents = safeCents(l.price);
      if (safeMilli(l.quantity) === null) return setError(`Line ${i + 1}: enter a quantity above 0`);
      if (cents === null) return setError(`Line ${i + 1}: enter a price like 49.00`);
      if (!l.description.trim()) return setError(`Line ${i + 1}: enter a description`);
      lines.push({
        catalogItemId: l.catalogItemId,
        kind: l.kind,
        code: l.code,
        description: l.description,
        quantity: l.quantity,
        unitPriceCents: cents,
        taxable: l.taxable,
      });
    }
    const body = {
      customerId: f.customerId,
      vehicleId: f.vehicleId || null,
      ...(job ? {} : { locationId: f.locationId }),
      priceTierId: f.priceTierId || null,
      poNumber: f.poNumber,
      customerGstNumber: f.customerGstNumber,
      customerNotes: f.customerNotes,
      scheduledStart,
      scheduledEnd,
      isDropOff: f.isDropOff,
      assignedUserId: f.assignedUserId || null,
      lines,
      ...(!job && scheduledStart ? { status: 'SCHEDULED' } : {}),
    };
    save.mutate(body, { onSuccess: (saved) => onSaved(saved), onError: (err) => setError(errorMessage(err)) });
  };

  const bookable = (staff.data ?? []).filter((s) => !f.locationId || s.locationIds.includes(f.locationId));

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      {error && <Alert>{error}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle>Customer and vehicle</CardTitle>
        </CardHeader>
        <CardBody className="flex flex-col gap-4">
          {!f.customerId ? (
            <CustomerPicker
              onPick={(id) => setF({ ...f, customerId: id, vehicleId: '', priceTierId: '', customerGstNumber: '' })}
              onNew={canAddCustomers ? () => setAdding('customer') : undefined}
            />
          ) : (
            <div className="flex items-center gap-3 rounded-lg bg-surface-2 px-4 py-3">
              {c?.type === 'BUSINESS' ? <Building2 className="size-5 text-muted" /> : <User className="size-5 text-muted" />}
              <div className="min-w-0 flex-1">
                <p className="font-medium" data-testid="picked-customer">
                  {c?.displayName ?? 'Loading…'}
                </p>
                <p className="flex flex-wrap gap-2 text-sm text-muted">
                  {c?.phone}
                  {c?.poRequired && <Badge tone="warning">PO required</Badge>}
                  {c?.taxExempt && <Badge>Tax exempt</Badge>}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setF({ ...f, customerId: '', vehicleId: '' })}>
                Change
              </Button>
            </div>
          )}
          {c && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Field
                  label="Vehicle"
                  htmlFor="job-vehicle"
                  hint={c.vehicles.length || canAddCustomers ? undefined : 'Add vehicles on the customer page'}
                >
                  <Select id="job-vehicle" value={f.vehicleId} onChange={(e) => setF({ ...f, vehicleId: e.target.value })}>
                    <option value="">No vehicle</option>
                    {c.vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {vehicleLabel(v)}
                        {v.licensePlate ? ` · ${v.licensePlate}` : ''}
                      </option>
                    ))}
                  </Select>
                </Field>
                {canAddCustomers && (
                  <Button variant="ghost" size="sm" className="self-start" onClick={() => setAdding('vehicle')}>
                    <Plus /> Add vehicle
                  </Button>
                )}
              </div>
              <Field label="Price level" htmlFor="job-tier">
                <Select id="job-tier" value={f.priceTierId} onChange={(e) => setF({ ...f, priceTierId: e.target.value })}>
                  <option value="">Default</option>
                  {(levels.data ?? []).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          )}
          {!job && !me.activeLocationId && me.locations.length > 1 && (
            <Field label="Location" htmlFor="job-location">
              <Select id="job-location" value={f.locationId} onChange={(e) => setF({ ...f, locationId: e.target.value, assignedUserId: '' })}>
                <option value="">Choose a location</option>
                {me.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>Work</CardTitle>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPicking((p) => !p)}>
              {picking ? <X /> : <Plus />} {picking ? 'Close' : 'From price list'}
            </Button>
            <Button variant="ghost" size="sm" onClick={addCustom}>
              <Plus /> Custom line
            </Button>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4">
          {picking && <ItemPicker priceTierId={tierId} onPick={addItem} />}
          {f.lines.length === 0 && !picking && <p className="py-4 text-center text-sm text-muted">No work added yet.</p>}
          {f.lines.map((l, i) => (
            <div key={l.key} className="grid grid-cols-6 gap-2 border-b border-border pb-4 last:border-0 last:pb-0 sm:grid-cols-12" data-testid="job-line">
              <div className="col-span-6 sm:col-span-5">
                <Input aria-label={`Line ${i + 1} description`} value={l.description} onChange={(e) => setLine(l.key, { description: e.target.value })} placeholder="Description" />
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                  {l.catalogItemId ? (
                    <>
                      {l.code} · {ITEM_KIND_LABELS[l.kind]}
                    </>
                  ) : (
                    <select
                      aria-label={`Line ${i + 1} type`}
                      value={l.kind}
                      onChange={(e) => setLine(l.key, { kind: e.target.value as ItemKind })}
                      className="h-8 rounded border border-border bg-surface px-1 pointer-coarse:h-11"
                    >
                      <option value="SERVICE">Service</option>
                      <option value="PART">Part</option>
                    </select>
                  )}
                  <label className="flex items-center gap-1 pointer-coarse:min-h-11 pointer-coarse:px-1">
                    <input type="checkbox" className="pointer-coarse:size-5" checked={l.taxable} onChange={(e) => setLine(l.key, { taxable: e.target.checked })} /> GST
                  </label>
                </p>
              </div>
              <Input
                aria-label={`Line ${i + 1} quantity`}
                inputMode="decimal"
                className="col-span-2 sm:col-span-2"
                value={l.quantity}
                onChange={(e) => setLine(l.key, { quantity: e.target.value })}
              />
              <Input
                aria-label={`Line ${i + 1} unit price`}
                inputMode="decimal"
                className="col-span-2 sm:col-span-2"
                value={l.price}
                onChange={(e) => setLine(l.key, { price: e.target.value })}
              />
              <span className="col-span-1 flex h-11 items-center justify-end text-sm font-medium tabular-nums sm:col-span-2">
                {formatCents(totals.lines[i]?.lineSubtotalCents ?? 0)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="col-span-1 justify-self-end"
                aria-label={`Remove line ${i + 1}`}
                onClick={() => setF((s) => ({ ...s, lines: s.lines.filter((x) => x.key !== l.key) }))}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          {f.lines.length > 0 && (
            <dl className="ml-auto grid w-full max-w-xs grid-cols-2 gap-y-1 text-sm">
              <dt className="text-muted">Subtotal</dt>
              <dd className="text-right tabular-nums">{formatCents(totals.subtotalCents)}</dd>
              <dt className="text-muted">{exempt ? 'GST (tax exempt)' : `GST ${rate && rate.isActive ? `${rate.rateBps / 100}%` : ''}`}</dt>
              <dd className="text-right tabular-nums">{formatCents(totals.taxCents)}</dd>
              <dt className="font-semibold">Total</dt>
              <dd className="text-right font-semibold tabular-nums" data-testid="job-total">
                {formatCents(totals.totalCents)}
              </dd>
            </dl>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Schedule</CardTitle>
        </CardHeader>
        <CardBody className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Date" htmlFor="job-date">
              <DateField id="job-date" value={f.date} onChange={(v) => setF({ ...f, date: v })} />
            </Field>
            <Field label="Start" htmlFor="job-start">
              <Input id="job-start" type="time" step={900} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
            </Field>
            <Field label="End" htmlFor="job-end">
              <Input id="job-end" type="time" step={900} value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Technician" htmlFor="job-tech">
              <Select id="job-tech" value={f.assignedUserId} onChange={(e) => setF({ ...f, assignedUserId: e.target.value })}>
                <option value="">Unassigned</option>
                {bookable.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Checkbox
              className="self-end"
              label="Drop-off (customer leaves the vehicle)"
              checked={f.isDropOff}
              onChange={(e) => setF({ ...f, isDropOff: e.target.checked })}
            />
          </div>
          {!job && <p className="text-sm text-muted">With a date and time the job is saved as scheduled; without one it is saved as a quote.</p>}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invoice details</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field
            label="PO number"
            htmlFor="job-po"
            hint={c?.poRequired ? 'This customer needs a PO number on every invoice' : undefined}
          >
            <Input
              id="job-po"
              value={f.poNumber}
              onChange={(e) => setF({ ...f, poNumber: e.target.value })}
              aria-invalid={!!c?.poRequired && !f.poNumber.trim()}
            />
          </Field>
          <Field label="Customer GST number" htmlFor="job-gst">
            <Input id="job-gst" value={f.customerGstNumber} onChange={(e) => setF({ ...f, customerGstNumber: e.target.value })} />
          </Field>
          <Field label="Notes for the customer" htmlFor="job-notes" hint="Printed on the quote and invoice" className="sm:col-span-2">
            <textarea
              id="job-notes"
              rows={3}
              value={f.customerNotes}
              onChange={(e) => setF({ ...f, customerNotes: e.target.value })}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
            />
          </Field>
        </CardBody>
      </Card>

      <div className={cn('sticky bottom-20 z-20 flex gap-2 rounded-lg border border-border bg-surface p-3 shadow-lg md:bottom-4')}>
        <span className="mr-auto self-center text-sm text-muted">
          Total <span className="font-semibold text-fg tabular-nums">{formatCents(totals.totalCents)}</span>
        </span>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : job ? 'Save changes' : 'Create job'}
        </Button>
      </div>

      <Dialog open={adding === 'customer'} onOpenChange={(o) => !o && setAdding(null)}>
        {adding === 'customer' && (
          <DialogContent title="New customer" className="sm:max-w-2xl">
            <CustomerForm
              onDone={(created) => {
                setF((s) => ({ ...s, customerId: created.id, vehicleId: '', priceTierId: '', customerGstNumber: '' }));
                setAdding(null);
              }}
            />
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={adding === 'vehicle'} onOpenChange={(o) => !o && setAdding(null)}>
        {adding === 'vehicle' && f.customerId && (
          <DialogContent title="Add vehicle">
            <VehicleForm
              customerId={f.customerId}
              onDone={(created) => {
                setF((s) => ({ ...s, vehicleId: created.id }));
                setAdding(null);
              }}
            />
          </DialogContent>
        )}
      </Dialog>
    </form>
  );
}
