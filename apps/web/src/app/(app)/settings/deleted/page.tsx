'use client';

import { APP_CONFIG, DELETED_RECORD_TYPES, type DeletedRecordDto, type DeletedRecordType } from '@glassdesk/shared';
import { ArrowLeft, RotateCcw, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useDeletedRecords, useRestore } from '@/components/activity/use-activity';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { cn, formatDateTime } from '@/lib/utils';

const TYPE_LABELS: Record<DeletedRecordType, string> = {
  Customer: 'Customers',
  Vehicle: 'Vehicles',
  Job: 'Jobs',
  JobNote: 'Job notes',
  JobPhoto: 'Job photos',
  CatalogItem: 'Price list',
  PriceTier: 'Price levels',
  Disclaimer: 'Disclaimers',
  Supplier: 'Suppliers',
  User: 'Staff',
  Location: 'Locations',
};
const ONE: Record<DeletedRecordType, string> = {
  Customer: 'Customer',
  Vehicle: 'Vehicle',
  Job: 'Job',
  JobNote: 'Job note',
  JobPhoto: 'Job photo',
  CatalogItem: 'Price list item',
  PriceTier: 'Price level',
  Disclaimer: 'Disclaimer',
  Supplier: 'Supplier',
  User: 'Staff member',
  Location: 'Location',
};

export default function DeletedItemsPage() {
  // Everything once; the chips and the search narrow it down here.
  const all = useDeletedRecords();
  const restore = useRestore();
  const [type, setType] = useState<DeletedRecordType | ''>('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState<string | null>(null);

  const records = all.data ?? [];
  const present = DELETED_RECORD_TYPES.filter((t) => records.some((r) => r.type === t));
  const needle = text.trim().toLowerCase();
  const rows = records.filter((r) => (!type || r.type === type) && (!needle || `${r.label} ${r.detail ?? ''}`.toLowerCase().includes(needle)));

  function bringBack(r: DeletedRecordDto) {
    setError(null);
    setRestored(null);
    restore.mutate(r, {
      onSuccess: () => setRestored(`${r.label} is back.`),
      onError: (err) => setError(`${r.label}: ${errorMessage(err)}`),
    });
  }

  return (
    <>
      <Link href="/settings" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <PageHeader
        title="Deleted items"
        description="Anything deleted can be brought back here. Invoices and payments are never deleted; they are voided and stay on record."
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input type="search" aria-label="Search deleted items" placeholder="Name, job number, note…" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
        </div>
        {present.length > 1 && (
          <div role="group" aria-label="Kind of record" className="flex gap-2 overflow-x-auto pb-1">
            {(['', ...present] as const).map((t) => (
              <button
                key={t || 'all'}
                type="button"
                aria-pressed={type === t}
                onClick={() => setType(t)}
                className={cn(
                  'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
                  type === t ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
                )}
              >
                {t ? TYPE_LABELS[t] : 'All'}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      {restored && (
        <div className="mb-4">
          <Alert tone="success">{restored}</Alert>
        </div>
      )}
      {all.isError && <Alert>{errorMessage(all.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((r) => (
          <div key={`${r.type}-${r.id}`} data-testid="deleted-row" className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{r.label}</span>
                <Badge>{ONE[r.type]}</Badge>
              </span>
              {r.detail && <span className="block truncate text-sm text-muted">{r.detail}</span>}
              <span className="block text-sm text-muted">
                Deleted {formatDateTime(r.deletedAt, APP_CONFIG.defaultTimezone)}
                {r.deletedBy && ` by ${r.deletedBy}`}
              </span>
            </span>
            <Button variant="secondary" disabled={restore.isPending} onClick={() => bringBack(r)} aria-label={`Restore ${r.label}`}>
              <RotateCcw /> Restore
            </Button>
          </div>
        ))}
        {all.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {all.isSuccess && rows.length === 0 && (
          <p className="px-5 py-10 text-center text-muted">{records.length === 0 ? 'Nothing has been deleted.' : 'Nothing matches.'}</p>
        )}
      </Card>
      <p className="mt-3 text-sm text-muted">Shows what you are allowed to restore, at the locations you are viewing.</p>
    </>
  );
}
