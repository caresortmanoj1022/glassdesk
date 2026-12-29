'use client';

import { formatCents, JOB_STATUS_LABELS, type JobStatus } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { ChevronRight, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { JobStatusBadge } from '@/components/jobs/status-badge';
import { useJobs } from '@/components/jobs/use-jobs';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Checkbox, Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useCan, useMe, useUrlSearchText } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { WEEKDAY_DATE_TIME } from '@/lib/dates';

const FILTERS: { label: string; status: JobStatus[] }[] = [
  { label: 'Open', status: ['QUOTE', 'SCHEDULED', 'IN_PROGRESS'] },
  { label: 'Quotes', status: ['QUOTE'] },
  { label: 'Scheduled', status: ['SCHEDULED'] },
  { label: 'In progress', status: ['IN_PROGRESS'] },
  { label: 'Completed', status: ['COMPLETED'] },
  { label: 'Cancelled', status: ['CANCELLED'] },
  { label: 'All', status: [] },
];

export default function JobsPage() {
  const me = useMe().data;
  const canWrite = useCan('jobs.write');
  const [text, setText] = useUrlSearchText();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState(0);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);

  const jobs = useJobs({ q, status: FILTERS[filter]!.status, includeDeleted });
  const rows = jobs.data?.pages.flatMap((p) => p.items) ?? [];
  const showLocation = me?.activeLocationId === null && (me?.locations.length ?? 0) > 1;
  const zone = (id: string) => me?.locations.find((l) => l.id === id)?.timezone ?? 'America/Edmonton';

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Quotes and jobs at this location, newest first. Search by job number, customer, phone, plate, VIN or PO."
        actions={
          canWrite && (
            <Button asChild>
              <Link href="/jobs/new">
                <Plus /> New job
              </Link>
            </Button>
          )
        }
      />
      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input type="search" aria-label="Search jobs" placeholder="#1042, name, plate or PO" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
        </div>
        <div role="group" aria-label="Job status" className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f, i) => (
            <button
              key={f.label}
              type="button"
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
              className={cn(
                'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
                filter === i ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {jobs.isError && <Alert>{errorMessage(jobs.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((j) => (
          <Link key={j.id} href={`/jobs/${j.id}`} data-testid="job-row" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="w-14 shrink-0 font-semibold tabular-nums text-muted">#{j.number}</span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{j.customerName}</span>
                <JobStatusBadge status={j.status} />
                {j.poMissing && <Badge tone="warning">PO missing</Badge>}
                {showLocation && <Badge>{j.locationCode}</Badge>}
                {j.deletedAt && <Badge tone="danger">Deleted</Badge>}
              </span>
              <span className="block truncate text-sm text-muted">
                {[
                  j.vehicle,
                  j.scheduledStart ? DateTime.fromISO(j.scheduledStart, { zone: zone(j.locationId) }).toFormat(WEEKDAY_DATE_TIME) : null,
                  j.assignedUser?.name,
                ]
                  .filter(Boolean)
                  .join(' · ') || JOB_STATUS_LABELS[j.status]}
              </span>
            </span>
            <span className="font-medium tabular-nums">{formatCents(j.totalCents)}</span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {jobs.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {jobs.isSuccess && rows.length === 0 && <p className="px-5 py-10 text-center text-muted">{q ? `No jobs match “${q}”.` : 'No jobs here yet.'}</p>}
      </Card>
      {jobs.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => jobs.fetchNextPage()} disabled={jobs.isFetchingNextPage}>
            {jobs.isFetchingNextPage ? 'Loading…' : 'Show more'}
          </Button>
        </div>
      )}
      {canWrite && <Checkbox className="mt-3" label="Show deleted" checked={includeDeleted} onChange={(e) => setIncludeDeleted(e.target.checked)} />}
    </>
  );
}
