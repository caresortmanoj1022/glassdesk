'use client';

import { formatCents } from '@glassdesk/shared';
import { ChevronRight, Plus, Building2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { OrderStatusBadge } from '@/components/purchasing/order-status';
import { day, usePurchaseOrders, type OrderFilter } from '@/components/purchasing/use-purchasing';
import { when } from '@/components/stock/count-status';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { useCan, useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';

const FILTERS: { value: OrderFilter; label: string; empty: string }[] = [
  { value: 'open', label: 'Waiting for delivery', empty: 'Nothing is on order right now.' },
  { value: 'draft', label: 'Drafts', empty: 'No draft orders.' },
  { value: 'received', label: 'Received', empty: 'No orders have been received yet.' },
  { value: 'cancelled', label: 'Cancelled', empty: 'No cancelled orders.' },
  { value: 'all', label: 'All', empty: 'No orders yet.' },
];

export default function OrderingPage() {
  const [filter, setFilter] = useState<OrderFilter>('open');
  const orders = usePurchaseOrders(filter);
  const canWrite = useCan('purchasing.write');
  const me = useMe().data;
  const showLocation = me?.activeLocationId === null && (me?.locations.length ?? 0) > 1;
  const rows = orders.data ?? [];
  const current = FILTERS.find((f) => f.value === filter)!;

  return (
    <>
      <PageHeader
        title="Ordering"
        description="Parts ordered from suppliers. When a delivery arrives, open the order and receive it: the parts go into stock at the order's cost."
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/ordering/suppliers">
                <Building2 /> Suppliers
              </Link>
            </Button>
            {canWrite && (
              <Button asChild>
                <Link href="/ordering/new">
                  <Plus /> New order
                </Link>
              </Button>
            )}
          </>
        }
      />
      <div role="group" aria-label="Order status" className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((x) => (
          <button
            key={x.value}
            type="button"
            aria-pressed={filter === x.value}
            onClick={() => setFilter(x.value)}
            className={cn(
              'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
              filter === x.value ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
            )}
          >
            {x.label}
          </button>
        ))}
      </div>

      {orders.isError && <Alert>{errorMessage(orders.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((o) => (
          <Link key={o.id} href={`/ordering/${o.id}`} data-testid="order-row" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="w-14 shrink-0 font-semibold tabular-nums text-muted">#{o.number}</span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{o.supplier.name}</span>
                <OrderStatusBadge status={o.status} />
                {showLocation && <Badge>{o.locationCode}</Badge>}
              </span>
              <span className="block truncate text-sm text-muted">
                {[
                  o.orderedAt ? `Ordered ${when(o.orderedAt)}` : `Started ${when(o.createdAt)}`,
                  o.expectedDate && (o.status === 'ORDERED' || o.status === 'PARTLY_RECEIVED') ? `expected ${day(o.expectedDate)}` : null,
                  `${o.lineCount} ${o.lineCount === 1 ? 'part' : 'parts'}`,
                  o.status === 'PARTLY_RECEIVED' ? `${o.linesOutstanding} still to come` : null,
                  o.supplierReference && `their ref ${o.supplierReference}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </span>
            <span className="text-right font-medium tabular-nums">{formatCents(o.totalCents)}</span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {orders.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {orders.isSuccess && rows.length === 0 && <p className="px-5 py-10 text-center text-muted">{current.empty}</p>}
      </Card>
      <p className="mt-3 text-sm text-muted">Totals are before GST.</p>
    </>
  );
}
