'use client';

import { locationCreateSchema, openingSummary, WEEKDAY_LABELS, type LocationDto } from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { keys, useCan, useLocations } from '@/lib/queries';

type FormState = {
  code: string;
  name: string;
  phone: string;
  email: string;
  addressLine1: string;
  city: string;
  province: string;
  postalCode: string;
  timezone: string;
  opensAt: string;
  closesAt: string;
  openDays: number[];
};

const empty: FormState = {
  code: '',
  name: '',
  phone: '',
  email: '',
  addressLine1: '',
  city: '',
  province: 'AB',
  postalCode: '',
  timezone: 'America/Edmonton',
  opensAt: '08:30',
  closesAt: '17:00',
  openDays: [0, 1, 2, 3, 4, 5, 6],
};
/** Monday first, the way the calendar shows the week. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

function LocationForm({ initial, taxRateId, onDone }: { initial?: LocationDto; taxRateId: string; onDone: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState<FormState>(
    initial
      ? {
          code: initial.code,
          name: initial.name,
          phone: initial.phone ?? '',
          email: initial.email ?? '',
          addressLine1: initial.addressLine1 ?? '',
          city: initial.city ?? '',
          province: initial.province,
          postalCode: initial.postalCode ?? '',
          timezone: initial.timezone,
          opensAt: initial.opensAt,
          closesAt: initial.closesAt,
          openDays: initial.openDays,
        }
      : empty,
  );
  const [error, setError] = useState<string | null>(null);
  /** A new shop's code follows its name ("Nisku" → NIS) until someone types their own. */
  const [codeTouched, setCodeTouched] = useState(!!initial);
  const save = useMutation({
    mutationFn: (body: object) => (initial ? api.patch(`/locations/${initial.id}`, body) : api.post('/locations', body)),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['locations'] });
      await qc.invalidateQueries({ queryKey: keys.me });
      onDone();
    },
    onError: (e) => setError(errorMessage(e)),
  });
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = locationCreateSchema.safeParse({
      ...f,
      email: f.email || null,
      postalCode: f.postalCode || null,
      defaultTaxRateId: initial?.defaultTaxRateId ?? taxRateId,
    });
    if (!parsed.success) return setError(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('. '));
    save.mutate(parsed.data);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Name" htmlFor="name" className="sm:col-span-2">
          <Input
            id="name"
            value={f.name}
            onChange={(e) => {
              const name = e.target.value;
              const code = name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
              setF({ ...f, name, ...(codeTouched ? {} : { code }) });
            }}
          />
        </Field>
        <Field label="Short code" htmlFor="code" hint="Shown on labels when viewing all shops">
          <Input
            id="code"
            value={f.code}
            onChange={(e) => {
              setCodeTouched(true);
              setF({ ...f, code: e.target.value.toUpperCase() });
            }}
            maxLength={10}
          />
        </Field>
      </div>
      <Field label="Address" htmlFor="addressLine1">
        <Input id="addressLine1" value={f.addressLine1} onChange={set('addressLine1')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="City" htmlFor="city">
          <Input id="city" value={f.city} onChange={set('city')} />
        </Field>
        <Field label="Province" htmlFor="province">
          <Input id="province" value={f.province} onChange={set('province')} maxLength={2} />
        </Field>
        <Field label="Postal code" htmlFor="postalCode">
          <Input id="postalCode" value={f.postalCode} onChange={set('postalCode')} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" htmlFor="phone">
          <Input id="phone" type="tel" value={f.phone} onChange={set('phone')} />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" value={f.email} onChange={set('email')} />
        </Field>
      </div>
      <Field label="Time zone" htmlFor="timezone">
        <Input id="timezone" value={f.timezone} onChange={set('timezone')} />
      </Field>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium">Opening hours</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Opens" htmlFor="opensAt">
            <Input id="opensAt" type="time" step={900} value={f.opensAt} onChange={set('opensAt')} />
          </Field>
          <Field label="Closes" htmlFor="closesAt">
            <Input id="closesAt" type="time" step={900} value={f.closesAt} onChange={set('closesAt')} />
          </Field>
        </div>
        <div role="group" aria-label="Days open" className="flex flex-wrap gap-2">
          {WEEK.map((d) => {
            const on = f.openDays.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => setF({ ...f, openDays: on ? f.openDays.filter((x) => x !== d) : [...f.openDays, d] })}
                className={
                  on
                    ? 'h-11 min-w-14 rounded-lg border border-primary bg-primary-soft px-3 text-sm font-medium text-primary'
                    : 'h-11 min-w-14 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-muted'
                }
              >
                {WEEKDAY_LABELS[d]}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted">Shown on the calendar. Jobs can't be booked outside these hours.</p>
      </fieldset>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : 'Save location'}
      </Button>
    </form>
  );
}

export default function LocationsPage() {
  const canManage = useCan('locations.manage');
  const [showDeleted, setShowDeleted] = useState(false);
  const locations = useLocations(showDeleted);
  const [editing, setEditing] = useState<LocationDto | 'new' | null>(null);
  const qc = useQueryClient();
  const toggle = useMutation({
    mutationFn: (l: LocationDto) => (l.deletedAt ? api.post(`/locations/${l.id}/restore`) : api.delete(`/locations/${l.id}`)),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['locations'] });
      await qc.invalidateQueries({ queryKey: keys.me });
    },
  });
  const taxRateId = locations.data?.[0]?.defaultTaxRateId ?? '';

  return (
    <>
      <PageHeader
        title="Locations"
        description="Every job, calendar, stock item and staff member belongs to a location."
        actions={
          canManage && (
            <Button onClick={() => setEditing('new')} disabled={!taxRateId}>
              <Plus /> Add location
            </Button>
          )
        }
      />
      {canManage && <Checkbox label="Show deleted" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} className="mb-2" />}
      {toggle.isError && <Alert>{errorMessage(toggle.error)}</Alert>}
      <Card className="divide-y divide-border">
        {locations.data?.map((l) => (
          <div key={l.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{l.name}</span>
                <Badge>{l.code}</Badge>
                {l.deletedAt && <Badge tone="danger">Deleted</Badge>}
                {!l.isActive && !l.deletedAt && <Badge tone="warning">Inactive</Badge>}
              </div>
              <p className="text-sm text-muted">
                {[l.addressLine1, l.city, l.province, l.postalCode].filter(Boolean).join(', ') || 'No address'} · {l.timezone}
              </p>
              <p className="text-sm text-muted" data-testid="location-hours">
                Open: {openingSummary(l)}
              </p>
            </div>
            {canManage && (
              <div className="flex gap-2">
                {!l.deletedAt && (
                  <Button variant="secondary" onClick={() => setEditing(l)}>
                    Edit
                  </Button>
                )}
                <Button variant={l.deletedAt ? 'secondary' : 'ghost'} onClick={() => toggle.mutate(l)} disabled={toggle.isPending}>
                  {l.deletedAt ? 'Restore' : 'Delete'}
                </Button>
              </div>
            )}
          </div>
        ))}
        {locations.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
      </Card>
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        {editing !== null && (
          <DialogContent title={editing === 'new' ? 'Add location' : `Edit ${editing.name}`}>
            <LocationForm initial={editing === 'new' ? undefined : editing} taxRateId={taxRateId} onDone={() => setEditing(null)} />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
