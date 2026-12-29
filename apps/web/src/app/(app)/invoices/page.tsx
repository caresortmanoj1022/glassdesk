'use client';

import { formatCents, type InvoiceStatus } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { ChevronRight, FileStack, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { InvoiceStatusBadge } from '@/components/invoices/status-badge';
import { useInvoices } from '@/components/invoices/use-invoices';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useMe, useUrlSearchText } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { DATE } from '@/lib/dates';

const FILTERS: { label: string; status: InvoiceStatus[]; overdue?: boolean }[] = [
  { label: 'Unpaid', status: ['ISSUED', 'PARTIALLY_PAID'] },
  { label: 'Overdue', status: [], overdue: true },
  { label: 'Paid', status: ['PAID'] },
  { label: 'Void', status: ['VOID'] },
  { label: 'All', status: [] },
];

const day = (iso: string) => DateTime.fromISO(iso).toFormat(DATE);

export default function InvoicesPage() {
  const me = useMe().data;
  const [text, setText] = useUrlSearchText();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);

  const f = FILTERS[filter]!;
  const invoices = useInvoices({ q, status: f.status, overdue: !!f.overdue });
  const rows = invoices.data?.pages.flatMap((p) => p.items) ?? [];
  const showLocation = me?.activeLocationId === null && (me?.locations.length ?? 0) > 1;

  return (
    <>
      <PageHeader
        title="Invoices"
        description="Invoices are made from completed jobs. Open a job and press Create invoice."
        actions={
          <Button variant="secondary" asChild>
            <Link href="/invoices/statements">
              <FileStack /> Monthly statements
            </Link>
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input type="search" aria-label="Search invoices" placeholder="Invoice number, customer or PO" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
        </div>
        <div role="group" aria-label="Invoice status" className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((x, i) => (
            <button
              key={x.label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
              className={cn(
                'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
                filter === i ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
              )}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      {invoices.isError && <Alert>{errorMessage(invoices.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((i) => (
          <Link key={i.id} href={`/invoices/${i.id}`} data-testid="invoice-row" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="w-14 shrink-0 font-semibold tabular-nums text-muted">#{i.number}</span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{i.billToName}</span>
                <InvoiceStatusBadge status={i.status} overdue={i.overdue} />
                {showLocation && <Badge>{i.locationCode}</Badge>}
              </span>
              <span className="block truncate text-sm text-muted">
                {[`Issued ${day(i.issueDate)}`, i.status !== 'VOID' && i.balanceCents > 0 ? `due ${day(i.dueDate)}` : null, i.poNumber && `PO ${i.poNumber}`, `job #${i.jobNumber}`]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </span>
            <span className="text-right tabular-nums">
              <span className={cn('block font-medium', i.status === 'VOID' && 'text-muted line-through')}>{formatCents(i.totalCents)}</span>
              {i.balanceCents > 0 && i.balanceCents !== i.totalCents && <span className="block text-xs text-muted">{formatCents(i.balanceCents)} owing</span>}
            </span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {invoices.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {invoices.isSuccess && rows.length === 0 && (
          <p className="px-5 py-10 text-center text-muted">{q ? `No invoices match “${q}”.` : 'No invoices here.'}</p>
        )}
      </Card>
      {invoices.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => invoices.fetchNextPage()} disabled={invoices.isFetchingNextPage}>
            {invoices.isFetchingNextPage ? 'Loading…' : 'Show more'}
          </Button>
        </div>
      )}
    </>
  );
}
