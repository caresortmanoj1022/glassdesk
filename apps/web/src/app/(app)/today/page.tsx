'use client';

import { JOB_TRANSITIONS, type CalendarEventDto, type JobDto, type JobStatus } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { CarFront, ChevronLeft, ChevronRight, KeyRound, Wrench } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useCalendarEvents } from '@/components/calendar/use-calendar';
import { JobStatusBadge } from '@/components/jobs/status-badge';
import { useJobMutation } from '@/components/jobs/use-jobs';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody } from '@/components/ui/card';
import { api, errorMessage } from '@/lib/api';
import { useCan, useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { DATE } from '@/lib/dates';

/** The one next step a technician takes on the shop floor, per status. */
const NEXT: Partial<Record<JobStatus, { to: JobStatus; label: string }>> = {
  QUOTE: { to: 'IN_PROGRESS', label: 'Start work' },
  SCHEDULED: { to: 'IN_PROGRESS', label: 'Start work' },
  IN_PROGRESS: { to: 'COMPLETED', label: 'Complete job' },
};

const GROUPS: { title: string; statuses: JobStatus[] }[] = [
  { title: 'In progress', statuses: ['IN_PROGRESS'] },
  { title: 'Up next', statuses: ['QUOTE', 'SCHEDULED'] },
  { title: 'Done', statuses: ['COMPLETED', 'INVOICED', 'PAID'] },
];

function JobCard({ e, zone, canWrite }: { e: CalendarEventDto; zone: string; canWrite: boolean }) {
  const move = useJobMutation((to: JobStatus) => api.post<JobDto>(`/jobs/${e.id}/status`, { to }));
  const next = NEXT[e.status];
  const allowed = !!next && canWrite && JOB_TRANSITIONS[e.status].includes(next.to);
  const time = (iso: string) => DateTime.fromISO(iso, { zone }).toFormat('h:mm a');
  return (
    <Card data-testid="today-job" className={cn(e.status === 'IN_PROGRESS' && 'border-primary')}>
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold tabular-nums">
              {time(e.start)} – {time(e.end)}
            </p>
            <p className="font-medium">{e.customerName}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <JobStatusBadge status={e.status} />
            <span className="text-sm text-muted tabular-nums">#{e.number}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          {e.vehicle && (
            <p className="flex items-center gap-2">
              <CarFront className="size-4 text-muted" /> {e.vehicle}
            </p>
          )}
          <p className="flex items-center gap-2">
            <Wrench className="size-4 text-muted" /> {e.title}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {e.isDropOff && (
            <Badge>
              <KeyRound className="mr-1 size-3" /> Drop-off
            </Badge>
          )}
          <Badge>{e.assignedUser?.name ?? 'Unassigned'}</Badge>
        </div>
        {move.isError && <Alert>{errorMessage(move.error)}</Alert>}
        <div className="flex gap-2">
          {allowed && (
            <Button size="lg" className="flex-1" disabled={move.isPending} onClick={() => move.mutate(next.to)}>
              {move.isPending ? 'Saving…' : next.label}
            </Button>
          )}
          <Button size="lg" variant="secondary" className={cn(!allowed && 'flex-1')} asChild>
            <Link href={`/jobs/${e.id}`}>Open job</Link>
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

/**
 * Shop-floor view for the shared iPad: today's booked jobs at this location as large cards,
 * with the one next step (start or complete) as a button. Uses the calendar feed, which the
 * API already scopes to the active location.
 */
export default function TodayPage() {
  const me = useMe().data;
  const canWrite = useCan('jobs.write');
  const zone = me?.locations.find((l) => l.id === me.activeLocationId)?.timezone ?? me?.locations[0]?.timezone ?? 'America/Edmonton';
  const [offset, setOffset] = useState(0);
  const myId = me?.actingUser?.id ?? me?.user.id;
  const isTech = me?.effectiveRole === 'TECHNICIAN';
  const [mineOnly, setMineOnly] = useState<boolean | null>(null);
  const mine = mineOnly ?? isTech;

  const day = DateTime.now().setZone(zone).startOf('day').plus({ days: offset });
  const range = useMemo(() => ({ from: day.toUTC().toISO()!, to: day.plus({ days: 1 }).toUTC().toISO()! }), [day]);
  const events = useCalendarEvents(range);
  // The calendar keeps the last day's list while the next one loads; here that would show
  // yesterday's jobs, with live buttons, under the new day's heading.
  const loading = events.isPending || events.isPlaceholderData;
  const all = (loading ? [] : (events.data ?? [])).filter((e) => e.status !== 'CANCELLED');
  const shown = mine ? all.filter((e) => e.assignedUser?.id === myId) : all;

  const dayLabel = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : offset === -1 ? 'Yesterday' : day.toFormat('cccc');

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h1 className="text-2xl font-semibold tracking-tight">{dayLabel}</h1>
          <p className="text-sm text-muted">{day.toFormat(`cccc ${DATE}`)}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="icon" aria-label="Previous day" onClick={() => setOffset((o) => o - 1)}>
            <ChevronLeft />
          </Button>
          {offset !== 0 && (
            <Button variant="secondary" onClick={() => setOffset(0)}>
              Today
            </Button>
          )}
          <Button variant="secondary" size="icon" aria-label="Next day" onClick={() => setOffset((o) => o + 1)}>
            <ChevronRight />
          </Button>
        </div>
        <div role="group" aria-label="Whose jobs" className="flex gap-2">
          {[
            { v: true, label: 'My jobs' },
            { v: false, label: 'Everyone' },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={mine === o.v}
              onClick={() => setMineOnly(o.v)}
              className={cn(
                'h-11 rounded-full border px-4 text-sm font-medium',
                mine === o.v ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {events.isError && <Alert>{errorMessage(events.error)}</Alert>}
      {loading && !events.isError && <p className="text-muted">Loading…</p>}
      {!loading && events.isSuccess && shown.length === 0 && (
        <Card>
          <CardBody className="py-12 text-center text-muted">
            {mine ? `Nothing booked for you ${offset === 0 ? 'today' : 'on this day'}.` : `Nothing booked ${offset === 0 ? 'today' : 'on this day'}.`}
            {mine && all.length > 0 && (
              <Button variant="ghost" className="mt-2 block w-full" onClick={() => setMineOnly(false)}>
                Show everyone&apos;s jobs ({all.length})
              </Button>
            )}
          </CardBody>
        </Card>
      )}

      <div className="flex flex-col gap-6">
        {GROUPS.map((g) => {
          const list = shown.filter((e) => g.statuses.includes(e.status));
          if (!list.length) return null;
          return (
            <section key={g.title}>
              <h2 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">
                {g.title} · {list.length}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {list.map((e) => (
                  <JobCard key={e.id} e={e} zone={zone} canWrite={canWrite} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
