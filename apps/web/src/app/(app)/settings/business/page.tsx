'use client';

import { businessSettingsUpdateSchema, type BusinessSettingsDto } from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Card, CardBody, PageHeader } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { keys, useBusinessSettings, useCan } from '@/lib/queries';

type Editable = Omit<BusinessSettingsDto, 'currency'>;
const TEXT_FIELDS: { key: keyof Editable; label: string; hint?: string; span?: boolean }[] = [
  { key: 'displayName', label: 'Display name', hint: 'Shown in the app and on invoices' },
  { key: 'legalName', label: 'Legal name' },
  { key: 'gstNumber', label: 'GST number', hint: 'Printed on every invoice, e.g. 123456789 RT0001' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'addressLine1', label: 'Address', span: true },
  { key: 'addressLine2', label: 'Address line 2', span: true },
  { key: 'city', label: 'City' },
  { key: 'province', label: 'Province' },
  { key: 'postalCode', label: 'Postal code' },
  { key: 'timezone', label: 'Time zone' },
];

function Form({ initial, canEdit }: { initial: BusinessSettingsDto; canEdit: boolean }) {
  const qc = useQueryClient();
  const [f, setF] = useState<Editable>(initial);
  const [message, setMessage] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null);
  const save = useMutation({
    mutationFn: (body: object) => api.patch<BusinessSettingsDto>('/settings/business', body),
    onSuccess: (data) => {
      qc.setQueryData(keys.settings, data);
      setMessage({ tone: 'success', text: 'Saved' });
    },
    onError: (e) => setMessage({ tone: 'danger', text: errorMessage(e) }),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const blankToNull = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === '' ? null : v]));
    const parsed = businessSettingsUpdateSchema.safeParse({ ...blankToNull, defaultPaymentTermsDays: Number(f.defaultPaymentTermsDays) });
    if (!parsed.success) return setMessage({ tone: 'danger', text: parsed.error.issues.map((i) => i.message).join('. ') });
    save.mutate(parsed.data);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXT_FIELDS.map((field) => (
          <Field key={field.key} label={field.label} htmlFor={field.key} hint={field.hint} className={field.span ? 'sm:col-span-2' : undefined}>
            <Input
              id={field.key}
              value={(f[field.key] as string | null) ?? ''}
              disabled={!canEdit}
              onChange={(e) => setF({ ...f, [field.key]: e.target.value })}
            />
          </Field>
        ))}
        <Field label="Default payment terms (days)" htmlFor="terms" hint="For business accounts">
          <Input
            id="terms"
            inputMode="numeric"
            value={String(f.defaultPaymentTermsDays)}
            disabled={!canEdit}
            onChange={(e) => setF({ ...f, defaultPaymentTermsDays: Number(e.target.value.replace(/\D/g, '') || 0) })}
          />
        </Field>
      </div>
      {canEdit && (
        <Button type="submit" disabled={save.isPending} className="self-start">
          {save.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      )}
    </form>
  );
}

export default function BusinessSettingsPage() {
  const settings = useBusinessSettings();
  const canEdit = useCan('settings.manage');
  return (
    <>
      <PageHeader title="Business" description={`Currency: ${settings.data?.currency ?? 'CAD'}. GST is set per location.`} />
      <Card>
        <CardBody>{settings.data ? <Form initial={settings.data} canEdit={canEdit} /> : <p className="text-muted">Loading…</p>}</CardBody>
      </Card>
    </>
  );
}
