'use client';

import type { SupplierDetailDto, SupplierDto } from '@glassdesk/shared';
import { ArrowLeft, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useSupplier, useSupplierMutation, useSuppliers } from '@/components/purchasing/use-purchasing';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan } from '@/lib/queries';

export default function SuppliersPage() {
  const [showDeleted, setShowDeleted] = useState(false);
  const suppliers = useSuppliers(showDeleted);
  const canWrite = useCan('purchasing.write');
  const [editing, setEditing] = useState<SupplierDto | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const remove = useSupplierMutation((id: string) => api.delete(`/suppliers/${id}`));
  const restore = useSupplierMutation((id: string) => api.post(`/suppliers/${id}/restore`));
  const rows = suppliers.data ?? [];

  return (
    <>
      <Link href="/ordering" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Ordering
      </Link>
      <PageHeader
        title="Suppliers"
        description="Where you buy glass and supplies. Their part numbers are remembered from your orders."
        actions={
          canWrite && (
            <Button onClick={() => setEditing('new')}>
              <Plus /> Add supplier
            </Button>
          )
        }
      />
      <div className="mb-4">
        <Checkbox label="Show deleted suppliers" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} />
      </div>
      {(suppliers.isError || error) && <Alert>{error ?? errorMessage(suppliers.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((s) => (
          <div key={s.id} data-testid="supplier-row" className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{s.name}</span>
                {s.deletedAt && <Badge tone="danger">Deleted</Badge>}
                {s.openOrders > 0 && <Badge tone="primary">{s.openOrders} on order</Badge>}
              </span>
              <span className="block truncate text-sm text-muted">
                {[s.contactName, s.phone, s.email, s.accountNumber && `account ${s.accountNumber}`].filter(Boolean).join(' · ') || 'No contact details'}
              </span>
            </span>
            {canWrite &&
              (s.deletedAt ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={restore.isPending}
                  onClick={() => {
                    setError(null);
                    restore.mutate(s.id, { onError: (err) => setError(errorMessage(err)) });
                  }}
                >
                  <RotateCcw /> Restore
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="icon" aria-label={`Edit ${s.name}`} onClick={() => setEditing(s)}>
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${s.name}`}
                    disabled={remove.isPending}
                    onClick={() => {
                      if (!window.confirm(`Delete ${s.name}? Past orders keep their supplier, and you can restore it later.`)) return;
                      setError(null);
                      remove.mutate(s.id, { onError: (err) => setError(errorMessage(err)) });
                    }}
                  >
                    <Trash2 />
                  </Button>
                </>
              ))}
          </div>
        ))}
        {suppliers.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {suppliers.isSuccess && rows.length === 0 && <p className="px-5 py-10 text-center text-muted">No suppliers yet.</p>}
      </Card>
      {editing && <SupplierDialog supplier={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function SupplierDialog({ supplier, onClose }: { supplier: SupplierDto | null; onClose: () => void }) {
  const detail = useSupplier(supplier?.id ?? null);
  const [form, setForm] = useState({
    name: supplier?.name ?? '',
    contactName: supplier?.contactName ?? '',
    phone: supplier?.phone ?? '',
    email: supplier?.email ?? '',
    accountNumber: supplier?.accountNumber ?? '',
    notes: supplier?.notes ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const save = useSupplierMutation((body: typeof form) =>
    supplier ? api.patch<SupplierDetailDto>(`/suppliers/${supplier.id}`, body) : api.post<SupplierDetailDto>('/suppliers', body),
  );
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  const parts = detail.data?.parts ?? [];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={supplier ? `Edit ${supplier.name}` : 'Add supplier'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            if (!form.name.trim()) return setError('Enter the supplier name');
            save.mutate(form, { onSuccess: onClose, onError: (err) => setError(errorMessage(err)) });
          }}
          className="flex flex-col gap-4"
        >
          <Field label="Name" htmlFor="sup-name">
            <Input id="sup-name" maxLength={150} value={form.name} onChange={set('name')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact (optional)" htmlFor="sup-contact">
              <Input id="sup-contact" maxLength={100} value={form.contactName} onChange={set('contactName')} />
            </Field>
            <Field label="Phone (optional)" htmlFor="sup-phone">
              <Input id="sup-phone" type="tel" maxLength={30} value={form.phone} onChange={set('phone')} />
            </Field>
            <Field label="Email (optional)" htmlFor="sup-email">
              <Input id="sup-email" type="email" maxLength={254} value={form.email} onChange={set('email')} />
            </Field>
            <Field label="Our account number (optional)" htmlFor="sup-account">
              <Input id="sup-account" maxLength={50} value={form.accountNumber} onChange={set('accountNumber')} />
            </Field>
          </div>
          <Field label="Notes (optional)" htmlFor="sup-notes" hint="Order cut-off time, delivery days, rep's name">
            <Input id="sup-notes" maxLength={2000} value={form.notes} onChange={set('notes')} />
          </Field>
          {parts.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium">Their part numbers</p>
              <ul className="max-h-40 divide-y divide-border overflow-y-auto rounded-lg border border-border text-sm" data-testid="supplier-parts">
                {parts.map((p) => (
                  <li key={p.itemId} className="flex justify-between gap-3 px-3 py-2">
                    <span className="min-w-0 truncate">
                      {p.code} <span className="text-muted">{p.name}</span>
                    </span>
                    <span className="shrink-0 font-medium">{p.supplierCode}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-muted">Change a part number on the next order and it is remembered.</p>
            </div>
          )}
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {supplier ? 'Save' : 'Add supplier'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
