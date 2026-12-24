'use client';

import { vehicleCreateSchema, type VehicleDto } from '@glassdesk/shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCustomerMutation } from './use-customers';

type FormState = Record<'year' | 'make' | 'model' | 'trim' | 'vin' | 'licensePlate' | 'colour' | 'notes', string>;

export function VehicleForm({
  customerId,
  initial,
  onDone,
}: {
  customerId: string;
  initial?: VehicleDto;
  onDone: (vehicle: VehicleDto) => void;
}) {
  const [f, setF] = useState<FormState>({
    year: initial?.year ? String(initial.year) : '',
    make: initial?.make ?? '',
    model: initial?.model ?? '',
    trim: initial?.trim ?? '',
    vin: initial?.vin ?? '',
    licensePlate: initial?.licensePlate ?? '',
    colour: initial?.colour ?? '',
    notes: initial?.notes ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const save = useCustomerMutation((body: object) =>
    initial
      ? api.put<VehicleDto>(`/customers/${customerId}/vehicles/${initial.id}`, body)
      : api.post<VehicleDto>(`/customers/${customerId}/vehicles`, body),
  );
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const vinLength = f.vin.replace(/[\s-]/g, '').length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Opened in a dialog inside the job form: React passes events up through portals.
    e.stopPropagation();
    const parsed = vehicleCreateSchema.safeParse({ ...f, year: f.year ? Number(f.year) : null });
    if (!parsed.success) return setError(parsed.error.issues.map((i) => i.message).join('. '));
    setError(null);
    save.mutate(parsed.data, { onSuccess: onDone, onError: (err) => setError(errorMessage(err)) });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Year" htmlFor="year">
          <Input id="year" inputMode="numeric" maxLength={4} value={f.year} onChange={set('year')} />
        </Field>
        <Field label="Make" htmlFor="make">
          <Input id="make" value={f.make} onChange={set('make')} />
        </Field>
        <Field label="Model" htmlFor="model">
          <Input id="model" value={f.model} onChange={set('model')} />
        </Field>
        <Field label="Trim" htmlFor="trim">
          <Input id="trim" value={f.trim} onChange={set('trim')} />
        </Field>
      </div>
      <Field label="VIN" htmlFor="vin" hint={vinLength ? `${vinLength} of 17 characters` : 'Needed to order the right glass'}>
        <Input
          id="vin"
          value={f.vin}
          onChange={(e) => setF({ ...f, vin: e.target.value.toUpperCase() })}
          className="font-mono tracking-wider"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Licence plate" htmlFor="licensePlate">
          <Input
            id="licensePlate"
            value={f.licensePlate}
            onChange={(e) => setF({ ...f, licensePlate: e.target.value.toUpperCase() })}
          />
        </Field>
        <Field label="Colour" htmlFor="colour">
          <Input id="colour" value={f.colour} onChange={set('colour')} />
        </Field>
      </div>
      <Field label="Notes" htmlFor="vnotes" hint="For example rain sensor, heated wipers, lane camera">
        <Input id="vnotes" value={f.notes} onChange={set('notes')} />
      </Field>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : initial ? 'Save vehicle' : 'Add vehicle'}
      </Button>
    </form>
  );
}
