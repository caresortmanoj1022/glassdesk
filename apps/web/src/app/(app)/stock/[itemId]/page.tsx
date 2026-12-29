'use client';

import { APP_CONFIG, formatCents } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { ArrowLeft, Bell, PackagePlus, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { AdjustStockDialog, LowLevelDialog } from '@/components/stock/stock-dialogs';
import { qty, useStockItem } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { useCan } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { DATE_TIME } from '@/lib/dates';

const signed = (n: number) => (n > 0 ? `+${qty(n)}` : qty(n));

export default function StockItemPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const stock = useStockItem(itemId);
  const canWrite = useCan('stock.write');
  const [dialog, setDialog] = useState<'adjust' | 'low' | null>(null);

  if (stock.isPending) return <p className="text-muted">Loading…</p>;
  if (stock.isError) return <Alert>{errorMessage(stock.error)}</Alert>;
  const s = stock.data;
  const several = s.levels.length > 1;

  return (
    <>
      <Link href="/stock" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Stock
      </Link>
      <div className="mb-4 flex flex-wrap items-start gap-3">
        <div className="mr-auto">
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold">
            {s.code}
            {s.low && (
              <Badge tone="warning">
                <TriangleAlert className="size-3" /> Low
              </Badge>
            )}
          </h1>
          <p className="text-muted">{s.name}</p>
        </div>
        {canWrite && (
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Button variant="secondary" onClick={() => setDialog('low')}>
              <Bell /> Low-stock level
            </Button>
            <Button onClick={() => setDialog('adjust')}>
              <PackagePlus /> Adjust stock
            </Button>
          </div>
        )}
      </div>

      <div className={cn('mb-6 grid gap-3', several ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-3')}>
        {several && (
          <Card>
            <CardBody>
              <p className="text-sm text-muted">All locations</p>
              <p className="text-3xl font-semibold tabular-nums">{qty(s.onHand)}</p>
              <p className="text-sm text-muted">
                {formatCents(s.valueCents)} at cost{s.avgCostCents !== null && ` · ${formatCents(s.avgCostCents)} each`}
              </p>
            </CardBody>
          </Card>
        )}
        {s.levels.map((l) => (
          <Card key={l.locationId} data-testid="stock-level" className={cn(l.low && 'border-amber-300')}>
            <CardBody>
              <p className="text-sm text-muted">{several ? l.locationName : 'In stock'}</p>
              <p className={cn('text-3xl font-semibold tabular-nums', l.onHand < 0 && 'text-red-700')}>{qty(l.onHand)}</p>
              <p className="text-sm text-muted">
                {l.minQuantity > 0 ? `Low at ${qty(l.minQuantity)}` : 'No low-stock level'}
                {l.onHand < 0 && ' · more used than recorded, check the count'}
              </p>
            </CardBody>
          </Card>
        ))}
        {!several && (
          <Card>
            <CardBody>
              <p className="text-sm text-muted">Value at cost</p>
              <p className="text-3xl font-semibold tabular-nums">{formatCents(s.valueCents)}</p>
              <p className="text-sm text-muted">{s.avgCostCents !== null ? `${formatCents(s.avgCostCents)} each on average` : 'Nothing in stock'}</p>
            </CardBody>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <ul className="divide-y divide-border">
          {s.movements.map((m) => (
            <li key={m.id} className="flex items-start gap-3 px-4 py-3 sm:px-5" data-testid="stock-movement">
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{m.label}</span>
                  {m.job && (
                    <Link href={`/jobs/${m.job.id}`} className="text-sm text-primary hover:underline">
                      Job #{m.job.number}
                    </Link>
                  )}
                  {m.count && (
                    <Link href={`/stock/counts/${m.count.id}`} className="text-sm text-primary hover:underline">
                      Count #{m.count.number}
                    </Link>
                  )}
                  {m.transfer && (
                    <Link href={`/stock/transfers/${m.transfer.id}`} className="text-sm text-primary hover:underline">
                      Transfer #{m.transfer.number}
                    </Link>
                  )}
                  {m.purchaseOrder && (
                    <Link href={`/ordering/${m.purchaseOrder.id}`} className="text-sm text-primary hover:underline">
                      Order #{m.purchaseOrder.number}
                    </Link>
                  )}
                  {several && <Badge>{m.locationCode}</Badge>}
                </span>
                <span className="block text-sm text-muted">
                  {[DateTime.fromISO(m.createdAt).setZone(APP_CONFIG.defaultTimezone).toFormat(DATE_TIME), m.by, m.type === 'ADJUSTMENT' ? m.note : null].filter(Boolean).join(' · ')}
                </span>
              </span>
              <span className="text-right tabular-nums">
                <span className={cn('block font-semibold', m.quantity < 0 ? 'text-red-700' : 'text-success')}>{signed(m.quantity)}</span>
                <span className="block text-xs text-muted">{formatCents(m.valueCents)}</span>
              </span>
            </li>
          ))}
          {s.movements.length === 0 && (
            <li className="px-5 py-10 text-center text-muted">
              No stock recorded yet.{canWrite && ' Use Adjust stock with “Opening stock” to enter what is on the shelf.'}
            </li>
          )}
          {s.moreMovements && <li className="px-5 py-3 text-sm text-muted">Showing the latest 100 changes.</li>}
        </ul>
      </Card>

      {dialog === 'adjust' && <AdjustStockDialog item={s} onClose={() => setDialog(null)} />}
      {dialog === 'low' && <LowLevelDialog item={s} onClose={() => setDialog(null)} />}
    </>
  );
}
