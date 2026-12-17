'use client';

import { quantityToMilli, type StockItemDto } from '@glassdesk/shared';
import { ArrowLeft, Plus, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { qty, useCreateTransfer, useStockList } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Card, PageHeader } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';

interface Line {
  item: StockItemDto;
  quantity: string;
}

const milli = (s: string): number | null => {
  try {
    return quantityToMilli(s.trim());
  } catch {
    return null;
  }
};

export default function NewTransferPage() {
  const me = useMe().data;
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [note, setNote] = useState('');
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);
  const parts = useStockList(q, false);
  const create = useCreateTransfer();

  if (!me) return <p className="text-muted">Loading…</p>;
  if (me.activeLocationId !== null) {
    return (
      <>
        <Link href="/stock/transfers" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
          <ArrowLeft className="size-4" /> Transfers
        </Link>
        <Alert>To move stock between locations, choose “All locations” in the location menu at the top.</Alert>
      </>
    );
  }

  const fromName = me.locations.find((l) => l.id === from)?.name;
  const onHandAt = (item: StockItemDto) => item.levels.find((l) => l.locationId === from)?.onHand ?? 0;
  const picked = new Set(lines.map((l) => l.item.itemId));
  const results = text.trim() ? (parts.data ?? []).filter((p) => !picked.has(p.itemId)).slice(0, 8) : [];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!from || !to) return setError('Choose where the stock comes from and where it goes');
    if (from === to) return setError('Choose two different locations');
    if (lines.length === 0) return setError('Add at least one part');
    for (const l of lines) {
      const m = milli(l.quantity);
      if (m === null || m <= 0) return setError(`Enter a quantity above 0 for ${l.item.code}`);
      if (m / 1000 > onHandAt(l.item)) return setError(`Only ${qty(Math.max(onHandAt(l.item), 0))} of ${l.item.code} in stock at ${fromName}`);
    }
    create.mutate(
      { fromLocationId: from, toLocationId: to, lines: lines.map((l) => ({ itemId: l.item.itemId, quantity: l.quantity.trim() })), note: note.trim() || undefined },
      { onSuccess: (t) => router.push(`/stock/transfers/${t.id}`), onError: (err) => setError(errorMessage(err)) },
    );
  }

  return (
    <>
      <Link href="/stock/transfers" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Transfers
      </Link>
      <PageHeader title="Move stock" description="The parts leave one location and arrive at the other straight away, at the same cost." />
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Card className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          <Field label="From" htmlFor="transfer-from">
            <Select id="transfer-from" value={from} onChange={(e) => setFrom(e.target.value)}>
              <option value="">Choose a location…</option>
              {me.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="To" htmlFor="transfer-to">
            <Select id="transfer-to" value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">Choose a location…</option>
              {me.locations
                .filter((l) => l.id !== from)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
            </Select>
          </Field>
        </Card>

        <Card>
          <div className="border-b border-border px-4 py-3 font-semibold sm:px-5">Parts</div>
          <ul className="divide-y divide-border">
            {lines.map((l, i) => {
              const m = milli(l.quantity);
              const over = from && m !== null && m / 1000 > onHandAt(l.item);
              return (
                <li key={l.item.itemId} data-testid="transfer-form-line" className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
                  <span className="min-w-0 flex-1 basis-full sm:basis-auto">
                    <span className="block font-semibold">{l.item.code}</span>
                    <span className="block truncate text-sm text-muted">
                      {l.item.name}
                      {from && ` · ${qty(onHandAt(l.item))} at ${fromName}`}
                    </span>
                    {over && <span className="block text-sm text-danger">More than {fromName} has</span>}
                  </span>
                  <Input
                    aria-label={`Quantity of ${l.item.code}`}
                    inputMode="decimal"
                    value={l.quantity}
                    onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, quantity: e.target.value } : x)))}
                    className={cn('w-24 text-right tabular-nums', over && 'border-danger')}
                  />
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${l.item.code}`} onClick={() => setLines(lines.filter((_, j) => j !== i))}>
                    <X />
                  </Button>
                </li>
              );
            })}
          </ul>
          <div className="relative px-4 py-3 sm:px-5">
            <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-1/2 text-muted sm:left-8" />
            <Input type="search" aria-label="Add a part" placeholder="Add a part: number or name" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
          </div>
          {results.length > 0 && (
            <ul className="border-t border-border" aria-label="Matching parts">
              {results.map((p) => (
                <li key={p.itemId}>
                  <button
                    type="button"
                    onClick={() => {
                      setLines([...lines, { item: p, quantity: '1' }]);
                      setText('');
                    }}
                    className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-2 sm:px-5"
                  >
                    <Plus className="size-4 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{p.code}</span> <span className="text-sm text-muted">{p.name}</span>
                    </span>
                    <span className="text-sm text-muted tabular-nums">{p.levels.map((l) => `${l.locationCode} ${qty(l.onHand)}`).join(' · ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {text.trim() && parts.isSuccess && results.length === 0 && <p className="px-5 pb-3 text-sm text-muted">No parts match “{text.trim()}”.</p>}
        </Card>

        <Field label="Note (optional)" htmlFor="transfer-note" hint="Who took it, vehicle, reason">
          <Input id="transfer-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => router.push('/stock/transfers')}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            Move stock
          </Button>
        </div>
      </form>
    </>
  );
}
