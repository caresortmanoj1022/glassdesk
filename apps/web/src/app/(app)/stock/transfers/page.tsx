'use client';

import { formatCents } from '@glassdesk/shared';
import { ArrowLeft, ArrowRight, ChevronRight, Truck } from 'lucide-react';
import Link from 'next/link';
import { when } from '@/components/stock/count-status';
import { qty, useStockTransfers } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Card, PageHeader } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { useCan, useMe } from '@/lib/queries';

export default function StockTransfersPage() {
  const transfers = useStockTransfers();
  const canWrite = useCan('stock.write');
  const me = useMe().data;
  const several = (me?.locations.length ?? 0) > 1;
  const viewingAll = me?.activeLocationId === null;
  const rows = transfers.data ?? [];

  return (
    <>
      <Link href="/stock" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Stock
      </Link>
      <PageHeader
        title="Transfers"
        description="Parts moved from one location to another. They leave one shop and arrive at the other in one step, at the same cost."
        actions={
          canWrite &&
          several &&
          viewingAll && (
            <Button asChild>
              <Link href="/stock/transfers/new">
                <Truck /> Move stock
              </Link>
            </Button>
          )
        }
      />
      {canWrite && several && !viewingAll && (
        <p className="mb-4 rounded-lg bg-surface-2 px-4 py-3 text-sm text-muted">
          To move stock between locations, choose “All locations” in the location menu at the top.
        </p>
      )}
      {transfers.isError && <Alert>{errorMessage(transfers.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((t) => (
          <Link key={t.id} href={`/stock/transfers/${t.id}`} data-testid="transfer-row" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">
                Transfer #{t.number}
                <span className="inline-flex items-center gap-1 text-sm font-normal text-muted">
                  {t.from.name} <ArrowRight className="size-3.5" /> {t.to.name}
                </span>
              </span>
              <span className="block truncate text-sm text-muted">
                {[when(t.createdAt), t.createdBy, t.lines.map((l) => `${qty(l.quantity)} × ${l.code}`).join(', ')].filter(Boolean).join(' · ')}
              </span>
            </span>
            <span className="text-right text-sm tabular-nums">{formatCents(t.valueCents)}</span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {transfers.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {transfers.isSuccess && rows.length === 0 && <p className="px-5 py-10 text-center text-muted">No stock has been moved between locations yet.</p>}
      </Card>
    </>
  );
}
