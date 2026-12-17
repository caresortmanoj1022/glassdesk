'use client';

import { formatCents } from '@glassdesk/shared';
import { ChevronRight, ClipboardList, Search, TriangleAlert, Truck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { qty, useStockList } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function StockPage() {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [low, setLow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);

  const stock = useStockList(q, low);
  const rows = stock.data ?? [];
  const several = (rows[0]?.levels.length ?? 0) > 1;
  const totalValue = rows.reduce((t, r) => t + r.valueCents, 0);

  return (
    <>
      <PageHeader
        title="Stock"
        description="Parts with “Track stock for this part” ticked in the price list. Completing a job takes its parts out of stock."
        actions={
          <>
            <Button asChild variant="secondary">
              <Link href="/stock/transfers">
                <Truck /> Transfers
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/stock/counts">
                <ClipboardList /> Stock counts
              </Link>
            </Button>
          </>
        }
      />
      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input type="search" aria-label="Search stock" placeholder="Part number or name" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
        </div>
        <div role="group" aria-label="Stock filter" className="flex flex-wrap items-center gap-2">
          {[
            { label: 'All parts', value: false },
            { label: 'Low stock', value: true },
          ].map((x) => (
            <button
              key={x.label}
              type="button"
              aria-pressed={low === x.value}
              onClick={() => setLow(x.value)}
              className={cn(
                'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
                low === x.value ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
              )}
            >
              {x.label}
            </button>
          ))}
          {stock.isSuccess && rows.length > 0 && (
            <span className="ml-auto text-sm text-muted">
              Value at cost: <span className="font-semibold text-fg tabular-nums">{formatCents(totalValue)}</span>
            </span>
          )}
        </div>
      </div>

      {stock.isError && <Alert>{errorMessage(stock.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((r) => (
          <Link key={r.itemId} href={`/stock/${r.itemId}`} data-testid="stock-row" className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{r.code}</span>
                {r.low && (
                  <Badge tone="warning">
                    <TriangleAlert className="size-3" /> Low
                  </Badge>
                )}
              </span>
              <span className="block truncate text-sm text-muted">{r.name}</span>
              {several && (
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {r.levels.map((l) => (
                    <Badge key={l.locationId} tone={l.low ? 'warning' : 'neutral'}>
                      {l.locationCode} {qty(l.onHand)}
                    </Badge>
                  ))}
                </span>
              )}
            </span>
            <span className="text-right tabular-nums">
              <span className={cn('block text-lg font-semibold', r.onHand < 0 && 'text-red-700')} data-testid="stock-on-hand">
                {qty(r.onHand)}
              </span>
              <span className="block text-xs text-muted">{r.valueCents ? formatCents(r.valueCents) : r.unit}</span>
            </span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {stock.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {stock.isSuccess && rows.length === 0 && (
          <p className="px-5 py-10 text-center text-muted">
            {low ? 'Nothing is low on stock.' : q ? `No parts match “${q}”.` : 'No parts are tracked yet. Tick “Track stock for this part” on a part in the price list.'}
          </p>
        )}
      </Card>
    </>
  );
}
