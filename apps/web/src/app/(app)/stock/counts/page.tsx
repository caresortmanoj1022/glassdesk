'use client';

import type { StockCountDto } from '@glassdesk/shared';
import { ArrowLeft, ChevronRight, ClipboardList } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CountStatusBadge, when } from '@/components/stock/count-status';
import { useStockCountMutation, useStockCounts } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan, useMe } from '@/lib/queries';

export default function StockCountsPage() {
  const counts = useStockCounts();
  const canWrite = useCan('stock.write');
  const me = useMe().data;
  const [starting, setStarting] = useState(false);
  const rows = counts.data ?? [];

  return (
    <>
      <Link href="/stock" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Stock
      </Link>
      <PageHeader
        title="Stock counts"
        description="Count what is on the shelf. When you post a count, the differences are written to stock. Parts you don't count stay as they are."
        actions={
          canWrite && (
            <Button onClick={() => setStarting(true)}>
              <ClipboardList /> Start a count
            </Button>
          )
        }
      />
      {counts.isError && <Alert>{errorMessage(counts.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((c) => (
          <Link key={c.id} href={`/stock/counts/${c.id}`} data-testid="count-row" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Count #{c.number}</span>
                <CountStatusBadge status={c.status} />
                {me?.activeLocationId === null && <Badge>{c.locationCode}</Badge>}
              </span>
              <span className="block text-sm text-muted">
                {[
                  c.status === 'POSTED' && c.postedAt ? `Posted ${when(c.postedAt)}` : `Started ${when(c.createdAt)}`,
                  c.status === 'POSTED' ? c.postedBy : c.createdBy,
                  c.note,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </span>
            <span className="text-right text-sm text-muted tabular-nums">
              {c.countedCount} of {c.lineCount}
              <span className="block text-xs">counted</span>
            </span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {counts.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {counts.isSuccess && rows.length === 0 && (
          <p className="px-5 py-10 text-center text-muted">
            No counts yet.{canWrite && ' Start one to check the shelf against the system.'}
          </p>
        )}
      </Card>
      {starting && <StartCountDialog onClose={() => setStarting(false)} />}
    </>
  );
}

function StartCountDialog({ onClose }: { onClose: () => void }) {
  const me = useMe().data;
  const router = useRouter();
  const ask = !!me && me.activeLocationId === null;
  const [locationId, setLocationId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const start = useStockCountMutation((body: Record<string, unknown>) => api.post<StockCountDto>('/stock/counts', body));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (ask && !locationId) return setError('Choose the location to count');
    start.mutate(
      { locationId: ask ? locationId : undefined, note: note.trim() || undefined },
      { onSuccess: (c) => router.push(`/stock/counts/${c.id}`), onError: (err) => setError(errorMessage(err)) },
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        title="Start a stock count"
        description="Every tracked part is listed. Count as many as you like, over as long as you need. Stock only changes when you post the count."
      >
        <form className="flex flex-col gap-4" onSubmit={submit}>
          {ask && (
            <Field label="Location" htmlFor="count-location">
              <Select id="count-location" value={locationId} onChange={(e) => setLocationId(e.target.value)}>
                <option value="">Choose a location…</option>
                {me.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Note (optional)" htmlFor="count-note" hint="e.g. Year-end count, Glass rack only">
            <Input id="count-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={start.isPending}>
              Start count
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
