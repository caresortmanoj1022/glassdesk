'use client';

import {
  AUDIT_ACTION_LABELS,
  AUDIT_ENTITY_LABELS,
  auditActionLabel,
  auditChanges,
  auditEntityLabel,
  type AuditLogDto,
} from '@glassdesk/shared';
import { ArrowLeft, ChevronDown, Download, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { activityParams, EMPTY_FILTER, useActivity, useActivityPeople, type ActivityFilter } from '@/components/activity/use-activity';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Field, Select } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { when } from '@/components/stock/count-status';
import { cn } from '@/lib/utils';
import { DateField } from '@/components/ui/date-field';

const byLabel = (a: [string, string], b: [string, string]) => a[1].localeCompare(b[1]);
const TYPES = Object.entries(AUDIT_ENTITY_LABELS).sort(byLabel);
const ACTIONS = Object.entries(AUDIT_ACTION_LABELS).sort(byLabel);
/** Changes to a user record that happen to be made by that same user still name the record. */
const SELF_EDITS = new Set(['create', 'update', 'delete', 'restore']);

function ActivityLog() {
  const params = useSearchParams();
  const router = useRouter();
  const me = useMe().data;
  const [filter, setFilter] = useState<ActivityFilter>({
    ...EMPTY_FILTER,
    userId: params.get('userId') ?? '',
    entityType: params.get('entityType') ?? '',
    entityId: params.get('entityId') ?? '',
  });
  const log = useActivity(filter);
  const people = useActivityPeople();
  const set = (patch: Partial<ActivityFilter>) => setFilter({ ...filter, ...patch });
  const rows = log.data?.pages.flatMap((p) => p.items) ?? [];
  const locationName = new Map(me?.locations.map((l) => [l.id, l.name]));
  const showLocation = me?.activeLocationId === null && (me?.locations.length ?? 0) > 1;
  // Viewing one record's history fixes its kind; only filters the person set count.
  const filtered = Object.entries(filter).some(([k, v]) => v && k !== 'entityId' && !(k === 'entityType' && filter.entityId));
  const badRange = !!filter.from && !!filter.to && filter.from > filter.to;

  return (
    <>
      <Link href="/settings" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <PageHeader
        title="Activity log"
        description="Who changed what, and when. It follows the location menu at the top."
        actions={
          <Button variant="secondary" asChild>
            <a href={`/api/audit-logs/export.csv?${activityParams(filter).toString()}`} download>
              <Download /> Download CSV
            </a>
          </Button>
        }
      />

      {filter.entityId && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-primary-soft px-4 py-3 text-sm">
          <span>
            History of <span className="font-semibold">{rows[0]?.label ?? auditEntityLabel(filter.entityType)}</span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              set({ entityType: '', entityId: '' });
              router.replace('/settings/audit');
            }}
          >
            <X /> Show everything
          </Button>
        </div>
      )}

      <Card className="mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Person" htmlFor="act-person">
          <Select id="act-person" value={filter.userId} onChange={(e) => set({ userId: e.target.value })}>
            <option value="">Everyone</option>
            {(people.data ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Record" htmlFor="act-type">
          <Select id="act-type" value={filter.entityType} disabled={!!filter.entityId} onChange={(e) => set({ entityType: e.target.value })}>
            <option value="">Everything</option>
            {TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Action" htmlFor="act-action">
          <Select id="act-action" value={filter.action} onChange={(e) => set({ action: e.target.value })}>
            <option value="">Any action</option>
            {ACTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="From" htmlFor="act-from">
          <DateField id="act-from" value={filter.from} onChange={(v) => set({ from: v })} />
        </Field>
        <Field label="To" htmlFor="act-to">
          <DateField id="act-to" value={filter.to} onChange={(v) => set({ to: v })} />
        </Field>
        {filtered && (
          <div className="sm:col-span-2 lg:col-span-5">
            <Button variant="ghost" size="sm" onClick={() => setFilter({ ...EMPTY_FILTER, entityType: filter.entityId ? filter.entityType : '', entityId: filter.entityId })}>
              <X /> Clear filters
            </Button>
          </div>
        )}
      </Card>

      {badRange && <Alert>The “To” date is before the “From” date.</Alert>}
      {log.isError && !badRange && <Alert>{errorMessage(log.error)}</Alert>}
      <Card className={cn('divide-y divide-border', log.isPlaceholderData && 'opacity-60')} aria-busy={log.isFetching}>
        {rows.map((a) => (
          <ActivityRow key={a.id} entry={a} location={showLocation && a.locationId ? (locationName.get(a.locationId) ?? null) : null} />
        ))}
        {log.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {log.isSuccess && rows.length === 0 && <p className="px-5 py-10 text-center text-muted">Nothing matches these filters.</p>}
      </Card>
      {log.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" disabled={log.isFetchingNextPage} onClick={() => void log.fetchNextPage()}>
            {log.isFetchingNextPage ? 'Loading…' : 'Show older'}
          </Button>
        </div>
      )}
    </>
  );
}

function ActivityRow({ entry: a, location }: { entry: AuditLogDto; location: string | null }) {
  const [open, setOpen] = useState(false);
  // Deleting and restoring only flip "deleted at"; the action already says that.
  const changes = auditChanges(a.before, a.after).filter((c) => !(c.field === 'deletedAt' && (a.action === 'delete' || a.action === 'restore')));
  const who = a.actingUserName ?? a.userName ?? 'System';
  // "Marcus signed in": the record is the person already named, so don't repeat it.
  const aboutThemselves = a.entityType === 'User' && (a.entityId === a.userId || a.entityId === a.actingUserId) && !SELF_EDITS.has(a.action);

  return (
    <div data-testid="activity-row" className="px-4 py-3 sm:px-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
        <span className="w-44 shrink-0 text-sm text-muted tabular-nums">{when(a.occurredAt)}</span>
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-medium">{who}</span>
          {a.actingUserName && a.userName && <span className="text-muted">on {a.userName}</span>}
          <Badge tone={a.action === 'delete' || a.action.endsWith('failed') || a.action.endsWith('locked') ? 'danger' : a.action === 'restore' ? 'success' : 'neutral'}>
            {auditActionLabel(a.action)}
          </Badge>
          {aboutThemselves ? null : a.link ? (
            <Link href={a.link} className="text-primary hover:underline">
              {a.label}
            </Link>
          ) : (
            <span>{a.label}</span>
          )}
        </span>
        <span className="flex items-center gap-2">
          {location && <span className="text-sm text-muted">{location}</span>}
          {changes.length > 0 && (
            <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
              {changes.length === 1 ? '1 change' : `${changes.length} changes`}
              <ChevronDown className={cn(open && 'rotate-180')} />
            </Button>
          )}
        </span>
      </div>
      {open && (
        <dl data-testid="activity-changes" className="mt-2 grid gap-x-4 gap-y-1 rounded-lg bg-surface-2 px-4 py-3 text-sm sm:grid-cols-[minmax(8rem,auto)_1fr]">
          {changes.map((c) => (
            <div key={c.field} className="contents">
              <dt className="text-muted">{c.label}</dt>
              <dd className="min-w-0 break-words">
                <span className="text-muted line-through">{c.from}</span> → <span>{c.to}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export default function AuditPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <ActivityLog />
    </Suspense>
  );
}
