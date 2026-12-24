'use client';

import { customerCreateSchema, type CustomerDto, type CustomerType } from '@glassdesk/shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Checkbox, Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useCustomerMutation, usePriceTiers } from './use-customers';

interface FormState {
  type: CustomerType;
  companyName: string;
  firstName: string;
  lastName: string;
  phone: string;
  altPhone: string;
  email: string;
  addressLine1: string;
  city: string;
  province: string;
  postalCode: string;
  gstNumber: string;
  priceTierId: string;
  paymentTerms: string;
  poRequired: boolean;
  taxExempt: boolean;
  taxExemptReason: string;
  notes: string;
}

const TERMS = [
  { value: '', label: 'Due on receipt' },
  { value: '15', label: 'Net 15 days' },
  { value: '30', label: 'Net 30 days' },
  { value: '45', label: 'Net 45 days' },
  { value: '60', label: 'Net 60 days' },
];

function initialState(c?: CustomerDto): FormState {
  return {
    type: c?.type ?? 'RETAIL',
    companyName: c?.companyName ?? '',
    firstName: c?.firstName ?? '',
    lastName: c?.lastName ?? '',
    phone: c?.phone ?? '',
    altPhone: c?.altPhone ?? '',
    email: c?.email ?? '',
    addressLine1: c?.addressLine1 ?? '',
    city: c?.city ?? '',
    province: c?.province ?? 'AB',
    postalCode: c?.postalCode ?? '',
    gstNumber: c?.gstNumber ?? '',
    priceTierId: c?.priceTierId ?? '',
    paymentTerms: c?.paymentTermsDays != null ? String(c.paymentTermsDays) : '',
    poRequired: c?.poRequired ?? false,
    taxExempt: c?.taxExempt ?? false,
    taxExemptReason: c?.taxExemptReason ?? '',
    notes: c?.notes ?? '',
  };
}

export function CustomerForm({ initial, onDone }: { initial?: CustomerDto; onDone: (c: CustomerDto) => void }) {
  const tiers = usePriceTiers();
  const [f, setF] = useState<FormState>(() => initialState(initial));
  const [error, setError] = useState<string | null>(null);
  const save = useCustomerMutation((body: object) =>
    initial ? api.patch<CustomerDto>(`/customers/${initial.id}`, body) : api.post<CustomerDto>('/customers', body),
  );
  const set =
    (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });
  const business = f.type === 'BUSINESS';
  const terms = TERMS.some((t) => t.value === f.paymentTerms)
    ? TERMS
    : [...TERMS, { value: f.paymentTerms, label: `Net ${f.paymentTerms} days` }];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Opened in a dialog inside the job form: React passes events up through portals.
    e.stopPropagation();
    const { paymentTerms, ...rest } = f;
    const parsed = customerCreateSchema.safeParse({
      ...rest,
      priceTierId: f.priceTierId || null,
      paymentTermsDays: paymentTerms === '' ? null : Number(paymentTerms),
      taxExemptReason: f.taxExempt ? f.taxExemptReason : '',
    });
    if (!parsed.success) return setError(parsed.error.issues.map((i) => i.message).join('. '));
    setError(null);
    save.mutate(parsed.data, { onSuccess: onDone, onError: (err) => setError(errorMessage(err)) });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      <div role="radiogroup" aria-label="Customer type" className="grid grid-cols-2 gap-2 rounded-lg bg-surface-2 p-1">
        {(['RETAIL', 'BUSINESS'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={f.type === t}
            onClick={() => setF({ ...f, type: t })}
            className={cn('h-11 rounded-md text-sm font-medium', f.type === t ? 'bg-surface shadow-sm' : 'text-muted')}
          >
            {t === 'RETAIL' ? 'Retail customer' : 'Business account'}
          </button>
        ))}
      </div>

      {business && (
        <Field label="Company name" htmlFor="companyName">
          <Input id="companyName" value={f.companyName} onChange={set('companyName')} autoComplete="off" />
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={business ? 'Contact first name' : 'First name'} htmlFor="firstName">
          <Input id="firstName" value={f.firstName} onChange={set('firstName')} autoComplete="off" />
        </Field>
        <Field label={business ? 'Contact last name' : 'Last name'} htmlFor="lastName">
          <Input id="lastName" value={f.lastName} onChange={set('lastName')} autoComplete="off" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" htmlFor="phone">
          <Input id="phone" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="off" />
        </Field>
        <Field label="Other phone" htmlFor="altPhone">
          <Input id="altPhone" type="tel" inputMode="tel" value={f.altPhone} onChange={set('altPhone')} autoComplete="off" />
        </Field>
      </div>
      <Field label="Email" htmlFor="email">
        <Input id="email" type="email" value={f.email} onChange={set('email')} autoComplete="off" />
      </Field>
      <Field label="Address" htmlFor="addressLine1">
        <Input id="addressLine1" value={f.addressLine1} onChange={set('addressLine1')} autoComplete="off" />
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

      <fieldset className="flex flex-col gap-4 border-t border-border pt-4">
        <legend className="sr-only">Billing</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price level" htmlFor="priceTierId">
            <Select id="priceTierId" value={f.priceTierId} onChange={set('priceTierId')}>
              <option value="">Standard prices</option>
              {tiers.data?.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Payment terms" htmlFor="paymentTerms">
            <Select id="paymentTerms" value={f.paymentTerms} onChange={set('paymentTerms')}>
              {terms.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {business && (
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <Field label="Customer GST number" htmlFor="gstNumber">
              <Input id="gstNumber" value={f.gstNumber} onChange={set('gstNumber')} />
            </Field>
            <Checkbox
              label="PO number required on every invoice"
              checked={f.poRequired}
              onChange={(e) => setF({ ...f, poRequired: e.target.checked })}
            />
          </div>
        )}
        <Checkbox
          label="Tax exempt (do not charge GST)"
          checked={f.taxExempt}
          onChange={(e) => setF({ ...f, taxExempt: e.target.checked })}
        />
        {f.taxExempt && (
          <Field label="Reason for exemption" htmlFor="taxExemptReason" hint="For example a status card or certificate number">
            <Input id="taxExemptReason" value={f.taxExemptReason} onChange={set('taxExemptReason')} />
          </Field>
        )}
      </fieldset>

      <Field label="Notes" htmlFor="notes" hint="Only staff see these">
        <textarea
          id="notes"
          rows={3}
          value={f.notes}
          onChange={set('notes')}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-fg sm:text-sm"
        />
      </Field>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : initial ? 'Save changes' : 'Add customer'}
      </Button>
    </form>
  );
}
