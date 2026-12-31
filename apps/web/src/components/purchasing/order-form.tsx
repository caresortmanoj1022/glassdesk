'use client';

import { centsToInput } from '@/components/catalog/use-catalog';
import {
  divRound,
  formatCents,
  parseDollarsToCents,
  quantityToMilli,
  type JobSummaryDto,
  type Paginated,
  type PurchaseOrderDto,
  type StockItemDto,
} from '@glassdesk/shared';
import { Plus, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { qty, useStockList } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Card } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { useOrderMutation, useSupplier, useSuppliers } from './use-purchasing';
import { DateField } from '@/components/ui/date-field';

interface Line {
  itemId: string;
  code: string;
  name: string;
  quantity: string;
  /** Dollars, as typed. */
  cost: string;
  supplierCode: string;
  /** Job number, as typed; empty for stock. */
  job: string;
}

const dollars = (cents: number) => centsToInput(cents);
const milli = (s: string): number | null => {
  try {
    return quantityToMilli(s.trim());
  } catch {
    return null;
  }
};
const cents = (s: string): number | null => {
  try {
    return parseDollarsToCents(s.trim());
  } catch {
    return null;
  }
};

/** Writes a new order, or rewrites a draft. Placed orders are not edited here. */
export function OrderForm({ order, forJob }: { order?: PurchaseOrderDto; forJob?: { id: string; number: number } }) {
  const me = useMe().data;
  const router = useRouter();
  const suppliers = useSuppliers();
  const [supplierId, setSupplierId] = useState(order?.supplier.id ?? '');
  const [locationId, setLocationId] = useState('');
  const [reference, setReference] = useState(order?.supplierReference ?? '');
  const [expected, setExpected] = useState(order?.expectedDate ?? '');
  const [note, setNote] = useState(order?.note ?? '');
  const [lines, setLines] = useState<Line[]>(
    order?.lines.map((l) => ({
      itemId: l.itemId,
      code: l.code,
      name: l.name,
      quantity: qty(l.quantity),
      cost: dollars(l.unitCostCents),
      supplierCode: l.supplierCode ?? '',
      job: l.job ? String(l.job.number) : '',
    })) ?? [],
  );
  // Job numbers already known to belong to an id (from the draft, or the job we came from).
  const knownJobs = useMemo(() => {
    const m = new Map<number, string>();
    for (const l of order?.lines ?? []) if (l.job) m.set(l.job.number, l.job.id);
    if (forJob) m.set(forJob.number, forJob.id);
    return m;
  }, [order, forJob]);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);
  const parts = useStockList(q, false);
  const supplier = useSupplier(supplierId || null);
  const codes = new Map((supplier.data?.parts ?? []).map((p) => [p.itemId, p.supplierCode]));

  const save = useOrderMutation((body: unknown) => (order ? api.put<PurchaseOrderDto>(`/purchase-orders/${order.id}`, body) : api.post<PurchaseOrderDto>('/purchase-orders', body)));

  if (!me) return <p className="text-muted">Loading…</p>;
  const viewingAll = me.activeLocationId === null;
  const picked = new Set(lines.map((l) => l.itemId));
  // Only once the search has caught up with the typing, so a quick tap never adds a part from the last search.
  const settled = !!text.trim() && q === text.trim() && !parts.isPlaceholderData;
  const results = settled ? (parts.data ?? []).filter((p) => !picked.has(p.itemId)).slice(0, 8) : [];
  const total = lines.reduce((t, l) => {
    const m = milli(l.quantity);
    const c = cents(l.cost);
    return m !== null && c !== null ? t + divRound(m * c, 1000) : t;
  }, 0);

  function add(p: StockItemDto) {
    setLines([
      ...lines,
      {
        itemId: p.itemId,
        code: p.code,
        name: p.name,
        quantity: '1',
        cost: p.avgCostCents !== null ? dollars(p.avgCostCents) : '',
        supplierCode: codes.get(p.itemId) ?? '',
        job: forJob ? String(forJob.number) : '',
      },
    ]);
    setText('');
  }
  const update = (i: number, patch: Partial<Line>) => setLines(lines.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  /** Job numbers typed on lines → job ids, looking up the ones we don't know yet. */
  async function jobIds(): Promise<Map<number, string>> {
    const map = new Map(knownJobs);
    for (const n of new Set(lines.map((l) => Number(l.job.replace('#', ''))).filter((n) => n > 0))) {
      if (map.has(n)) continue;
      const found = (await api.get<Paginated<JobSummaryDto>>(`/jobs?q=${n}`)).items.find((j) => j.number === n);
      if (!found) throw new Error(`Job #${n} was not found`);
      map.set(n, found.id);
    }
    return map;
  }

  async function submit(place: boolean) {
    setError(null);
    if (!supplierId) return setError('Choose a supplier');
    if (!order && viewingAll && !locationId) return setError('Choose the location this order is for');
    if (place && lines.length === 0) return setError('Add at least one part');
    for (const l of lines) {
      const m = milli(l.quantity);
      if (m === null || m <= 0) return setError(`Enter a quantity above 0 for ${l.code}`);
      if (cents(l.cost) === null) return setError(`Enter the cost of one ${l.code}`);
      if (l.job && !/^#?\d+$/.test(l.job.trim())) return setError(`"${l.job}" is not a job number`);
    }
    setBusy(true);
    try {
      const jobs = await jobIds();
      const body = {
        supplierId,
        ...(!order && viewingAll ? { locationId } : {}),
        supplierReference: reference,
        expectedDate: expected,
        note,
        lines: lines.map((l) => ({
          itemId: l.itemId,
          quantity: l.quantity.trim(),
          unitCostCents: cents(l.cost)!,
          supplierCode: l.supplierCode,
          jobId: l.job ? jobs.get(Number(l.job.replace('#', ''))) : null,
        })),
      };
      const saved = await save.mutateAsync(body);
      if (place) await api.post(`/purchase-orders/${saved.id}/place`);
      router.push(`/ordering/${saved.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  const supplierList = suppliers.data ?? [];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit(false);
      }}
      className="flex flex-col gap-4"
    >
      <Card className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <Field label="Supplier" htmlFor="po-supplier" hint={suppliers.isSuccess && supplierList.length === 0 ? 'Add your suppliers first.' : undefined}>
          <Select id="po-supplier" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">Choose a supplier…</option>
            {supplierList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        {!order && viewingAll ? (
          <Field label="For location" htmlFor="po-location">
            <Select id="po-location" value={locationId} onChange={(e) => setLocationId(e.target.value)}>
              <option value="">Choose a location…</option>
              {me.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <div className="hidden sm:block" />
        )}
        <Field label="Supplier's order number (optional)" htmlFor="po-reference" hint="Their confirmation or sales order number">
          <Input id="po-reference" maxLength={50} value={reference} onChange={(e) => setReference(e.target.value)} />
        </Field>
        <Field label="Expected (optional)" htmlFor="po-expected">
          <DateField id="po-expected" value={expected} onChange={setExpected} />
        </Field>
      </Card>

      <Card>
        <div className="border-b border-border px-4 py-3 font-semibold sm:px-5">Parts</div>
        <ul className="divide-y divide-border">
          {lines.map((l, i) => (
            <li key={l.itemId} data-testid="order-form-line" className="relative grid grid-cols-2 gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_6rem_7rem_8rem_6rem_auto] sm:items-end sm:px-5">
              <span className="col-span-2 min-w-0 pr-12 sm:col-span-1 sm:self-center sm:pr-0">
                <span className="block font-semibold">{l.code}</span>
                <span className="block truncate text-sm text-muted">{l.name}</span>
              </span>
              <Field label="Quantity" htmlFor={`po-qty-${i}`}>
                <Input id={`po-qty-${i}`} inputMode="decimal" value={l.quantity} onChange={(e) => update(i, { quantity: e.target.value })} className="text-right tabular-nums" />
              </Field>
              <Field label="Cost each" htmlFor={`po-cost-${i}`}>
                <Input id={`po-cost-${i}`} inputMode="decimal" placeholder="0.00" value={l.cost} onChange={(e) => update(i, { cost: e.target.value })} className="text-right tabular-nums" />
              </Field>
              <Field label="Their part no." htmlFor={`po-code-${i}`}>
                <Input id={`po-code-${i}`} maxLength={50} value={l.supplierCode} onChange={(e) => update(i, { supplierCode: e.target.value })} />
              </Field>
              <Field label="For job" htmlFor={`po-job-${i}`}>
                <Input id={`po-job-${i}`} inputMode="numeric" placeholder="#" value={l.job} onChange={(e) => update(i, { job: e.target.value })} />
              </Field>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${l.code}`} onClick={() => setLines(lines.filter((_, j) => j !== i))} className="absolute top-1 right-2 sm:static sm:justify-self-end">
                <X />
              </Button>
            </li>
          ))}
        </ul>
        <div className="relative px-4 py-3 sm:px-5">
          <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-1/2 text-muted sm:left-8" />
          <Input type="search" aria-label="Add a part" placeholder="Add a part: number or name" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
        </div>
        {results.length > 0 && (
          <ul className="border-t border-border" aria-label="Matching parts">
            {results.map((p) => (
              <li key={p.itemId}>
                <button type="button" onClick={() => add(p)} className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-2 sm:px-5">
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
        {settled && parts.isSuccess && results.length === 0 && (
          <p className="px-5 pb-3 text-sm text-muted">
            No stock parts match “{text.trim()}”. Parts must be set to track stock in the <Link href="/price-list" className="underline">price list</Link>.
          </p>
        )}
        {lines.length > 0 && (
          <p className="flex justify-between border-t border-border px-4 py-3 text-sm sm:px-5">
            <span className="text-muted">Total before GST</span>
            <span className="font-semibold tabular-nums">{formatCents(total)}</span>
          </p>
        )}
      </Card>

      <Field label="Note (optional)" htmlFor="po-note" hint="Delivery instructions, who to call">
        <Input id="po-note" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" variant="secondary" disabled={busy}>
          Save draft
        </Button>
        <Button type="button" disabled={busy} onClick={() => void submit(true)}>
          Save and place order
        </Button>
      </div>
    </form>
  );
}
