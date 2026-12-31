'use client';

import { centsToInput } from '@/components/catalog/use-catalog';
import { formatCents, parseDollarsToCents, quantityToMilli, type PurchaseOrderDto } from '@glassdesk/shared';
import { ArrowLeft, PackageCheck, Pencil, Send } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { OrderStatusBadge } from '@/components/purchasing/order-status';
import { day, useOrderMutation, usePurchaseOrder } from '@/components/purchasing/use-purchasing';
import { when } from '@/components/stock/count-status';
import { qty } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan, useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { DateField } from '@/components/ui/date-field';

const dollars = (cents: number) => centsToInput(cents);

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const order = usePurchaseOrder(id);
  const canWrite = useCan('purchasing.write');
  const me = useMe().data;
  const [error, setError] = useState<string | null>(null);
  const place = useOrderMutation(() => api.post<PurchaseOrderDto>(`/purchase-orders/${id}/place`));

  if (order.isPending) return <p className="text-muted">Loading…</p>;
  if (order.isError) return <Alert>{errorMessage(order.error)}</Alert>;
  const o = order.data;
  const open = o.status === 'ORDERED' || o.status === 'PARTLY_RECEIVED';
  const showLocation = (me?.locations.length ?? 0) > 1;

  return (
    <>
      <Link href="/ordering" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Ordering
      </Link>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold">
            Order #{o.number} <OrderStatusBadge status={o.status} />
            {showLocation && <Badge>{o.locationCode}</Badge>}
          </h1>
          <p className="mt-1 text-muted">
            {[
              o.supplier.name,
              o.orderedAt ? `ordered ${when(o.orderedAt)}${o.orderedBy ? ` by ${o.orderedBy}` : ''}` : `started ${when(o.createdAt)}${o.createdBy ? ` by ${o.createdBy}` : ''}`,
            ].join(' · ')}
          </p>
        </div>
        {canWrite && (
          <div className="flex flex-wrap gap-2">
            {o.status === 'DRAFT' && (
              <>
                <Button variant="secondary" asChild>
                  <Link href={`/ordering/${o.id}/edit`}>
                    <Pencil /> Edit
                  </Link>
                </Button>
                <Button
                  disabled={place.isPending || o.lines.length === 0}
                  onClick={() => {
                    setError(null);
                    place.mutate(undefined, { onError: (err) => setError(errorMessage(err)) });
                  }}
                >
                  <Send /> Place order
                </Button>
              </>
            )}
            {open && <ReceiveDialog order={o} />}
            {o.status !== 'CANCELLED' && o.status !== 'RECEIVED' && <DetailsDialog order={o} />}
            {(o.status === 'DRAFT' || o.status === 'ORDERED') && <StopDialog order={o} kind="cancel" />}
            {o.status === 'PARTLY_RECEIVED' && <StopDialog order={o} kind="close" />}
          </div>
        )}
      </div>
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      {o.status === 'DRAFT' && (
        <p className="mb-4 rounded-lg bg-surface-2 px-4 py-3 text-sm text-muted">
          This is a draft. Send it to {o.supplier.name} (phone, email or their website), then press Place order so it shows as waiting for delivery.
        </p>
      )}

      <dl className="mb-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">Supplier's order number</dt>
          <dd data-testid="order-reference">{o.supplierReference ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-muted">Expected</dt>
          <dd>{o.expectedDate ? day(o.expectedDate) : '—'}</dd>
        </div>
        {o.closedAt && (
          <div>
            <dt className="text-muted">{o.status === 'CANCELLED' ? 'Cancelled' : 'Closed'}</dt>
            <dd>
              {[when(o.closedAt), o.closedBy].filter(Boolean).join(' · ')}
              {o.closeReason && <span className="block text-muted">{o.closeReason}</span>}
            </dd>
          </div>
        )}
      </dl>
      {o.note && <p className="mb-4 rounded-lg bg-surface-2 px-4 py-3 text-sm">{o.note}</p>}

      <Card className="divide-y divide-border">
        {o.lines.map((l) => {
          const done = l.received >= l.quantity;
          return (
            <div key={l.id} data-testid="order-line" className="flex min-h-14 flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5">
              <span className="min-w-0 flex-1">
                <Link href={`/stock/${l.itemId}`} className="block font-semibold hover:underline">
                  {l.code}
                </Link>
                <span className="block truncate text-sm text-muted">
                  {[l.name, l.supplierCode && `their no. ${l.supplierCode}`].filter(Boolean).join(' · ')}
                </span>
                {l.job && (
                  <Link href={`/jobs/${l.job.id}`} className="block text-sm text-primary hover:underline">
                    For job #{l.job.number} · {l.job.customerName}
                  </Link>
                )}
              </span>
              <span className="text-right tabular-nums">
                <span className="block font-semibold">
                  {qty(l.quantity)} <span className="text-sm font-normal text-muted">{l.unit}</span>
                </span>
                <span className="block text-xs text-muted">
                  {formatCents(l.unitCostCents)} each · {formatCents(l.totalCents)}
                </span>
                {o.status !== 'DRAFT' && (
                  <span className={cn('block text-xs', done ? 'text-success' : 'text-muted')} data-testid="order-line-received">
                    {done ? 'All received' : `${qty(l.received)} received`}
                  </span>
                )}
              </span>
            </div>
          );
        })}
        {o.lines.length === 0 && <p className="px-5 py-6 text-center text-muted">No parts on this order yet.</p>}
        <div className="flex items-center justify-between px-4 py-3 text-sm sm:px-5">
          <span className="text-muted">Total before GST</span>
          <span className="font-semibold tabular-nums">{formatCents(o.totalCents)}</span>
        </div>
      </Card>

      {o.deliveries.length > 0 && (
        <>
          <h2 className="mt-6 mb-2 text-lg font-semibold">Deliveries</h2>
          <Card className="divide-y divide-border">
            {o.deliveries.map((d) => (
              <div key={d.at} data-testid="order-delivery" className="px-4 py-3 sm:px-5">
                <p className="font-medium">{[when(d.at), d.by].filter(Boolean).join(' · ')}</p>
                <p className="text-sm text-muted">
                  {d.lines.map((l) => `${qty(l.quantity)} × ${l.code}`).join(', ')} · {formatCents(d.lines.reduce((t, l) => t + l.valueCents, 0))} into stock
                </p>
                {d.note && <p className="text-sm">{d.note}</p>}
              </div>
            ))}
          </Card>
          <p className="mt-3 text-sm text-muted">Deliveries can't be undone. If parts go back to the supplier, adjust the stock on the part's page.</p>
        </>
      )}
    </>
  );
}

interface ReceiveRow {
  lineId: string;
  code: string;
  outstanding: number;
  quantity: string;
  cost: string;
  orderCost: string;
}

function ReceiveDialog({ order }: { order: PurchaseOrderDto }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ReceiveRow[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const receive = useOrderMutation((body: unknown) => api.post<PurchaseOrderDto>(`/purchase-orders/${order.id}/receive`, body));

  function start(next: boolean) {
    setOpen(next);
    if (!next) return;
    setError(null);
    setNote('');
    setRows(
      order.lines
        .filter((l) => l.received < l.quantity)
        .map((l) => {
          const outstanding = Math.round((l.quantity - l.received) * 1000) / 1000;
          return { lineId: l.id, code: l.code, outstanding, quantity: qty(outstanding), cost: dollars(l.unitCostCents), orderCost: dollars(l.unitCostCents) };
        }),
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const lines = [];
    for (const r of rows) {
      if (!r.quantity.trim() || r.quantity.trim() === '0') continue;
      let m: number;
      let c: number;
      try {
        m = quantityToMilli(r.quantity.trim());
      } catch {
        return setError(`"${r.quantity}" is not a quantity for ${r.code}`);
      }
      if (m / 1000 > r.outstanding) return setError(`Only ${qty(r.outstanding)} of ${r.code} is still to come`);
      try {
        c = parseDollarsToCents(r.cost.trim());
      } catch {
        return setError(`Enter the cost of one ${r.code}`);
      }
      lines.push({ lineId: r.lineId, quantity: r.quantity.trim(), ...(r.cost.trim() !== r.orderCost ? { unitCostCents: c } : {}) });
    }
    if (lines.length === 0) return setError('Enter what arrived');
    receive.mutate({ lines, note }, { onSuccess: () => setOpen(false), onError: (err) => setError(errorMessage(err)) });
  }

  return (
    <Dialog open={open} onOpenChange={start}>
      <Button onClick={() => start(true)}>
        <PackageCheck /> Receive delivery
      </Button>
      <DialogContent title={`Receive delivery: order #${order.number}`} description="Enter what came in the box. Leave a line at 0 if it didn't arrive. The parts go into stock straight away.">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <ul className="divide-y divide-border rounded-lg border border-border">
            {rows.map((r, i) => (
              <li key={r.lineId} data-testid="receive-line" className="grid grid-cols-2 gap-3 px-3 py-3">
                <span className="col-span-2 text-sm">
                  <span className="font-semibold">{r.code}</span> <span className="text-muted">· {qty(r.outstanding)} still to come</span>
                </span>
                <Field label="Arrived" htmlFor={`rcv-qty-${i}`}>
                  <Input
                    id={`rcv-qty-${i}`}
                    inputMode="decimal"
                    value={r.quantity}
                    onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, quantity: e.target.value } : x)))}
                    className="text-right tabular-nums"
                  />
                </Field>
                <Field label="Cost each (invoice)" htmlFor={`rcv-cost-${i}`}>
                  <Input
                    id={`rcv-cost-${i}`}
                    inputMode="decimal"
                    value={r.cost}
                    onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, cost: e.target.value } : x)))}
                    className="text-right tabular-nums"
                  />
                </Field>
              </li>
            ))}
          </ul>
          <Field label="Note (optional)" htmlFor="rcv-note" hint="Packing slip number, damage, who signed">
            <Input id="rcv-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={receive.isPending}>
              Receive into stock
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The parts of a placed order that can still change: their reference, expected date, note. */
function DetailsDialog({ order }: { order: PurchaseOrderDto }) {
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState('');
  const [expected, setExpected] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const save = useOrderMutation((body: unknown) => api.patch<PurchaseOrderDto>(`/purchase-orders/${order.id}`, body));
  if (order.status === 'DRAFT') return null;

  function start(next: boolean) {
    setOpen(next);
    if (!next) return;
    setError(null);
    setReference(order.supplierReference ?? '');
    setExpected(order.expectedDate ?? '');
    setNote(order.note ?? '');
  }

  return (
    <Dialog open={open} onOpenChange={start}>
      <Button variant="secondary" onClick={() => start(true)}>
        <Pencil /> Details
      </Button>
      <DialogContent title={`Order #${order.number} details`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            save.mutate({ supplierReference: reference, expectedDate: expected, note }, { onSuccess: () => setOpen(false), onError: (err) => setError(errorMessage(err)) });
          }}
          className="flex flex-col gap-4"
        >
          <Field label="Supplier's order number" htmlFor="po-d-reference">
            <Input id="po-d-reference" maxLength={50} value={reference} onChange={(e) => setReference(e.target.value)} />
          </Field>
          <Field label="Expected" htmlFor="po-d-expected">
            <DateField id="po-d-expected" value={expected} onChange={setExpected} />
          </Field>
          <Field label="Note" htmlFor="po-d-note">
            <Input id="po-d-note" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Cancel an order nothing has arrived on, or close one that will never be finished. */
function StopDialog({ order, kind }: { order: PurchaseOrderDto; kind: 'cancel' | 'close' }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const stop = useOrderMutation((body: unknown) => api.post<PurchaseOrderDto>(`/purchase-orders/${order.id}/${kind}`, body));
  const cancel = kind === 'cancel';

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setReason('');
        setError(null);
      }}
    >
      <Button variant="ghost" onClick={() => setOpen(true)}>
        {cancel ? 'Cancel order' : 'Close order'}
      </Button>
      <DialogContent
        title={cancel ? `Cancel order #${order.number}?` : `Close order #${order.number}?`}
        description={
          cancel
            ? 'Use this when the order was never sent, or the supplier is not sending anything. The order stays on record.'
            : 'Stop waiting for the rest: what has arrived stays in stock, and the missing parts are no longer on order.'
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            if (reason.trim().length < 3) return setError('Say why');
            stop.mutate({ reason }, { onSuccess: () => setOpen(false), onError: (err) => setError(errorMessage(err)) });
          }}
          className="flex flex-col gap-4"
        >
          <Field label="Reason" htmlFor="po-stop-reason" hint={cancel ? 'e.g. Ordered from another supplier' : 'e.g. Rest is discontinued'}>
            <Input id="po-stop-reason" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Keep order
            </Button>
            <Button type="submit" variant="danger" disabled={stop.isPending}>
              {cancel ? 'Cancel order' : 'Close order'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
