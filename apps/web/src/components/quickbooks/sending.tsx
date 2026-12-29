'use client';

import {
  QUICKBOOKS_SYNC_STATUS_LABELS,
  QUICKBOOKS_WALK_IN_LABELS,
  QUICKBOOKS_WALK_INS,
  type QuickBooksStatusDto,
  type QuickBooksSyncDto,
  type QuickBooksSyncStatus,
  type QuickBooksWalkIns,
} from '@glassdesk/shared';
import { RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { when } from '@/components/stock/count-status';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card } from '@/components/ui/card';
import { Field } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useQuickBooksSyncs, useRetrySync, useSetQuickBooksPreferences } from './use-quickbooks';
import { DateField } from '@/components/ui/date-field';

const TONE: Record<QuickBooksSyncStatus, 'neutral' | 'primary' | 'success' | 'danger' | 'warning'> = {
  PENDING: 'primary',
  SENT: 'success',
  FAILED: 'danger',
  SKIPPED: 'neutral',
};

/** How walk-ins appear in QuickBooks, and the day sending starts from. */
export function SendingCard({ status, onError }: { status: QuickBooksStatusDto; onError: (e: string | null) => void }) {
  const save = useSetQuickBooksPreferences();
  const [walkIns, setWalkIns] = useState<QuickBooksWalkIns | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const shownWalkIns = walkIns ?? status.walkIns;
  const startValue = start ?? status.startDate ?? '';

  function submit(input: { walkIns?: QuickBooksWalkIns; startDate?: string }) {
    onError(null);
    save.mutate(input, {
      onError: (e) => onError(errorMessage(e)),
      onSettled: () => {
        setWalkIns(null);
        setStart(null);
      },
    });
  }

  return (
    <Card className="p-5">
      <h2 className="font-semibold">What is sent</h2>
      <p className="mt-1 text-sm text-muted">
        New invoices and payments go to QuickBooks by themselves, a few seconds after they are saved, with the
        customers and price list items they need. Voiding one here voids it there too. Each delivery received on a
        purchase order goes as a bill from that supplier, at the order&apos;s costs plus GST.
      </p>

      <div className="mt-4 flex flex-col gap-2" role="radiogroup" aria-label="Walk-in customers in QuickBooks">
        <p className="text-sm font-medium">Walk-in customers</p>
        {QUICKBOOKS_WALK_INS.map((option) => {
          const checked = shownWalkIns === option;
          return (
            <label
              key={option}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm',
                checked ? 'border-primary bg-primary-soft' : 'border-border',
                save.isPending && 'cursor-not-allowed opacity-60',
              )}
            >
              <input
                type="radio"
                name="quickbooks-walk-ins"
                className="size-4 accent-[var(--color-primary)]"
                checked={checked}
                disabled={save.isPending}
                onChange={() => {
                  setWalkIns(option);
                  submit({ walkIns: option });
                }}
              />
              {QUICKBOOKS_WALK_IN_LABELS[option]}
            </label>
          );
        })}
        <p className="text-sm text-muted">Business accounts are always their own QuickBooks customer.</p>
      </div>

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          if (startValue) submit({ startDate: startValue });
        }}
      >
        <Field label="Send from" htmlFor="qb-start">
          <DateField id="qb-start" value={startValue} onChange={setStart} className="sm:w-56" />
        </Field>
        <Button type="submit" variant="secondary" disabled={!start || start === status.startDate || save.isPending}>
          Save date
        </Button>
      </form>
      <p className="mt-1.5 text-sm text-muted">
        Invoices and payments dated before this day stay out of QuickBooks. It is set when QuickBooks is first connected.
      </p>
    </Card>
  );
}

const FILTERS: { value: QuickBooksSyncStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'PENDING', label: 'Waiting' },
];

/** Everything queued for QuickBooks, newest first; failed ones can be tried again. */
export function SyncLog({ status }: { status: QuickBooksStatusDto }) {
  const [filter, setFilter] = useState<QuickBooksSyncStatus | ''>(status.failed ? 'FAILED' : '');
  const log = useQuickBooksSyncs(filter, status.pending > 0);
  const retry = useRetrySync();
  const [error, setError] = useState<string | null>(null);
  const items = log.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Sent to QuickBooks</h2>
          <p className="text-sm text-muted">
            {status.pending} waiting · {status.failed} failed
          </p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={filter === f.value ? 'primary' : 'secondary'}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {log.isError && (
        <div className="mt-3">
          <Alert>{errorMessage(log.error)}</Alert>
        </div>
      )}

      <ul className={cn('mt-3 divide-y divide-border', log.isPlaceholderData && 'opacity-60')}>
        {items.map((item) => (
          <SyncRow
            key={item.id}
            item={item}
            retrying={retry.isPending && retry.variables === item.id}
            onRetry={() => {
              setError(null);
              retry.mutate(item.id, { onError: (e) => setError(errorMessage(e)) });
            }}
          />
        ))}
      </ul>
      {!log.isPending && items.length === 0 && (
        <p className="mt-3 text-sm text-muted">
          {filter === 'FAILED' ? 'Nothing has failed.' : filter === 'PENDING' ? 'Nothing is waiting.' : 'Nothing has been sent yet.'}
        </p>
      )}
      {log.hasNextPage && (
        <Button variant="ghost" className="mt-2" disabled={log.isFetchingNextPage} onClick={() => log.fetchNextPage()}>
          Show older
        </Button>
      )}
    </Card>
  );
}

function SyncRow({ item, retrying, onRetry }: { item: QuickBooksSyncDto; retrying: boolean; onRetry: () => void }) {
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between" data-testid="sync-row">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          {item.link ? (
            <Link href={item.link} className="font-medium hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium">{item.label}</span>
          )}
          <Badge tone={TONE[item.status]}>{QUICKBOOKS_SYNC_STATUS_LABELS[item.status]}</Badge>
        </p>
        <p className="text-sm text-muted">
          {item.sentAt ? `Sent ${when(item.sentAt)}` : `Queued ${when(item.createdAt)}`}
          {item.attempts > 1 ? ` · ${item.attempts} tries` : ''}
        </p>
        {item.lastError && <p className="mt-1 text-sm text-danger">{item.lastError}</p>}
        {item.warning && <p className="mt-1 text-sm text-muted">{item.warning}</p>}
      </div>
      {item.status === 'FAILED' && (
        <Button variant="secondary" size="sm" className="self-start" disabled={retrying} onClick={onRetry}>
          <RotateCcw /> Try again
        </Button>
      )}
    </li>
  );
}
