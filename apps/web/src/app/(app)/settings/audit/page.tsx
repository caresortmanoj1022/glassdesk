'use client';

import { Badge, Card, PageHeader } from '@/components/ui/card';
import { useAuditLog, useMe } from '@/lib/queries';
import { formatDateTime } from '@/lib/utils';

export default function AuditPage() {
  const audit = useAuditLog();
  const me = useMe().data;
  const locationName = new Map(me?.locations.map((l) => [l.id, l.name]));
  return (
    <>
      <PageHeader title="Activity log" description="The latest 100 changes you can see. Full search and export come in milestone 9." />
      <Card className="divide-y divide-border">
        {audit.data?.items.map((a) => (
          <div key={a.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-4">
            <span className="w-44 shrink-0 text-sm text-muted">{formatDateTime(a.occurredAt)}</span>
            <span className="flex flex-1 flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{a.actingUserName ?? a.userName ?? 'System'}</span>
              {a.actingUserName && a.userName && <span className="text-muted">on {a.userName}</span>}
              <Badge>{a.action.replace(/_/g, ' ')}</Badge>
              <span className="text-muted">{a.entityType}</span>
            </span>
            {a.locationId && <span className="text-sm text-muted">{locationName.get(a.locationId) ?? ''}</span>}
          </div>
        ))}
        {audit.data?.items.length === 0 && <p className="px-5 py-4 text-muted">Nothing yet.</p>}
        {audit.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
      </Card>
    </>
  );
}
