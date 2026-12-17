'use client';

import { formatCents } from '@glassdesk/shared';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { when } from '@/components/stock/count-status';
import { qty, useStockTransfer } from '@/components/stock/use-stock';
import { Alert, Card } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';

export default function StockTransferPage() {
  const { transferId } = useParams<{ transferId: string }>();
  const transfer = useStockTransfer(transferId);
  if (transfer.isPending) return <p className="text-muted">Loading…</p>;
  if (transfer.isError) return <Alert>{errorMessage(transfer.error)}</Alert>;
  const t = transfer.data;

  return (
    <>
      <Link href="/stock/transfers" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Transfers
      </Link>
      <h1 className="text-2xl font-semibold">Transfer #{t.number}</h1>
      <p className="mb-4 flex flex-wrap items-center gap-1.5 text-muted" data-testid="transfer-route">
        {t.from.name} <ArrowRight className="size-4" /> {t.to.name} · {[when(t.createdAt), t.createdBy].filter(Boolean).join(' · ')}
      </p>
      {t.note && <p className="mb-4 rounded-lg bg-surface-2 px-4 py-3 text-sm">{t.note}</p>}
      <Card className="divide-y divide-border">
        {t.lines.map((l) => (
          <Link key={l.itemId} href={`/stock/${l.itemId}`} data-testid="transfer-line" className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{l.code}</span>
              <span className="block truncate text-sm text-muted">{l.name}</span>
            </span>
            <span className="text-right tabular-nums">
              <span className="block font-semibold">
                {qty(l.quantity)} <span className="text-sm font-normal text-muted">{l.unit}</span>
              </span>
              <span className="block text-xs text-muted">{formatCents(l.valueCents)} at cost</span>
            </span>
          </Link>
        ))}
        <div className="flex items-center justify-between px-4 py-3 text-sm sm:px-5">
          <span className="text-muted">Total at cost</span>
          <span className="font-semibold tabular-nums">{formatCents(t.valueCents)}</span>
        </div>
      </Card>
      <p className="mt-3 text-sm text-muted">Transfers can't be changed. To undo one, move the parts back with a new transfer.</p>
    </>
  );
}
