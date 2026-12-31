'use client';

import { formatCents, quantityToMilli, type StockCountDto, type StockCountLineDto } from '@glassdesk/shared';
import { ArrowLeft, Check, Printer, Search } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { CountSheet } from '@/components/stock/count-sheet';
import { CountStatusBadge, when } from '@/components/stock/count-status';
import { qty, useStockCount, useStockCountMutation } from '@/components/stock/use-stock';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, CardBody } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan } from '@/lib/queries';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'todo' | 'diff';
const FILTERS = [
  ['all', 'All parts'],
  ['todo', 'Not counted'],
  ['diff', 'Differences'],
] as const;
const signed = (n: number) => (n > 0 ? `+${qty(n)}` : qty(n));
const signedCents = (c: number) => (c > 0 ? `+${formatCents(c)}` : formatCents(c));

/** "" → null (not counted); "3" / "2.5" → thousandths; anything else → undefined (invalid). */
function parse(text: string): number | null | undefined {
  const t = text.trim();
  if (t === '') return null;
  try {
    const m = quantityToMilli(t);
    return m >= 0 ? m : undefined;
  } catch {
    return undefined;
  }
}
const toMilli = (n: number | null) => (n === null ? null : Math.round(n * 1000));

export default function StockCountPage() {
  const { countId } = useParams<{ countId: string }>();
  const count = useStockCount(countId);
  const canWrite = useCan('stock.write');
  const [filter, setFilter] = useState<Filter>('all');
  const [text, setText] = useState('');
  const [dialog, setDialog] = useState<'post' | 'cancel' | null>(null);
  /** What has been typed but not saved yet, per part. */
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Set<string>>(new Set());

  const save = useStockCountMutation((lines: { itemId: string; counted: string | null }[]) =>
    api.put<StockCountDto>(`/stock/counts/${countId}/lines`, { lines }),
  );

  const c = count.data;
  const lines = useMemo(() => c?.lines ?? [], [c]);
  const shown = useMemo(() => {
    const q = text.trim().toLowerCase();
    return lines.filter(
      (l) =>
        (filter === 'all' || (filter === 'todo' ? l.counted === null : l.difference !== null && l.difference !== 0)) &&
        (!q || l.code.toLowerCase().includes(q) || l.name.toLowerCase().includes(q)),
    );
  }, [lines, filter, text]);

  if (count.isPending) return <p className="text-muted">Loading…</p>;
  if (count.isError || !c) return <Alert>{errorMessage(count.error)}</Alert>;

  const open = c.status === 'OPEN';
  const editable = open && canWrite;
  const counted = lines.filter((l) => l.counted !== null);
  const changed = counted.filter((l) => l.difference !== 0);
  const valueKnown = changed.every((l) => l.valueCents !== null);
  const value = changed.reduce((t, l) => t + (l.valueCents ?? 0), 0);
  const unsaved = Object.keys(drafts).length > 0 || saving.size > 0;

  function commit(line: StockCountLineDto) {
    const draft = drafts[line.itemId];
    if (draft === undefined) return;
    const m = parse(draft);
    if (m === undefined) {
      setRowErrors((e) => ({ ...e, [line.itemId]: 'Enter 0 or more, up to 3 decimals' }));
      return;
    }
    setRowErrors(({ [line.itemId]: _, ...rest }) => rest);
    const clear = () => setDrafts(({ [line.itemId]: d, ...rest }) => (d === draft ? rest : { ...rest, [line.itemId]: d! }));
    if (m === toMilli(line.counted)) return clear();
    setSaving((s) => new Set(s).add(line.itemId));
    // mutateAsync, not mutate: mutate's own callbacks only run for the latest call, and
    // rows saved in quick succession must each clear their own "unsaved" state.
    save
      .mutateAsync([{ itemId: line.itemId, counted: m === null ? null : qty(m / 1000) }])
      .then(clear, (err) => setRowErrors((e) => ({ ...e, [line.itemId]: errorMessage(err) })))
      .finally(() =>
        setSaving((s) => {
          const n = new Set(s);
          n.delete(line.itemId);
          return n;
        }),
      );
  }

  /** Enter moves to the next part, like a paper count sheet. */
  function next(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const inputs = [...document.querySelectorAll<HTMLInputElement>('[data-count-input]')];
    const i = inputs.indexOf(e.currentTarget);
    (inputs[i + 1] ?? e.currentTarget).focus();
    if (!inputs[i + 1]) e.currentTarget.blur();
  }

  // The sheet prints the parts on screen, so "Not counted" prints only what is left to count.
  const showing = [filter !== 'all' && FILTERS.find(([v]) => v === filter)![1], text.trim() && `parts matching “${text.trim()}”`]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <div className="print:hidden">
        <Link href="/stock/counts" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
          <ArrowLeft className="size-4" /> Stock counts
        </Link>
        <div className="mb-4 flex flex-wrap items-start gap-3">
          <div className="mr-auto">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-semibold">
              Count #{c.number} <CountStatusBadge status={c.status} />
            </h1>
            <p className="text-muted">
              {[
                c.locationName,
                c.status === 'POSTED' && c.postedAt
                  ? `Posted ${when(c.postedAt)}${c.postedBy ? ` by ${c.postedBy}` : ''}`
                  : c.status === 'CANCELLED' && c.cancelledAt
                    ? `Cancelled ${when(c.cancelledAt)}`
                    : `Started ${when(c.createdAt)}${c.createdBy ? ` by ${c.createdBy}` : ''}`,
                c.note,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          {open && (
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <Button variant="secondary" onClick={() => window.print()} disabled={shown.length === 0}>
                <Printer /> Print count sheet
              </Button>
              {editable && (
                <>
                  <Button variant="secondary" onClick={() => setDialog('cancel')}>
                    Cancel count
                  </Button>
                  <Button onClick={() => setDialog('post')} disabled={unsaved || counted.length === 0}>
                    <Check /> Post count
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        {open && (
          <p className="mb-4 rounded-lg bg-surface-2 px-4 py-3 text-sm text-muted">
            {editable
              ? 'Type what is on the shelf; each part saves when you move on. “In system” is live, so jobs completed while you count are taken into account. Stock changes only when you post.'
              : 'This count is in progress. Only a manager can enter counts and post them.'}
          </p>
        )}

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Card>
            <CardBody>
              <p className="text-sm text-muted">Counted</p>
              <p className="text-3xl font-semibold tabular-nums" data-testid="count-progress">
                {counted.length} <span className="text-lg text-muted">of {lines.length}</span>
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-sm text-muted">{open ? 'Different from the system' : 'Changed in stock'}</p>
              <p className="text-3xl font-semibold tabular-nums" data-testid="count-differences">
                {changed.length}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-sm text-muted">{open ? 'Value of differences (estimate)' : 'Value of differences'}</p>
              <p className={cn('text-3xl font-semibold tabular-nums', value < 0 && 'text-red-700')} data-testid="count-value">
                {signedCents(value)}
              </p>
              {!valueKnown && <p className="text-xs text-muted">Some parts have no cost yet</p>}
            </CardBody>
          </Card>
        </div>

        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <Input type="search" aria-label="Search parts" placeholder="Part number or name" value={text} onChange={(e) => setText(e.target.value)} className="pl-9" />
          </div>
          <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
            {FILTERS.map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={filter === v}
                onClick={() => setFilter(v)}
                className={cn(
                  'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
                  filter === v ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Card className="divide-y divide-border">
          <div className="hidden items-center gap-3 px-4 py-2 text-xs font-medium text-muted sm:flex sm:px-5">
            <span className="flex-1">Part</span>
            <span className="w-20 text-right">{open ? 'In system' : 'Was'}</span>
            <span className="w-28 text-right">Counted</span>
            <span className="w-28 text-right">Difference</span>
          </div>
          {shown.map((l) => {
            const draft = drafts[l.itemId];
            const err = rowErrors[l.itemId];
            return (
              <div key={l.itemId} data-testid="count-line" className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:flex-nowrap sm:px-5">
                <span className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
                  <span className="block font-semibold">{l.code}</span>
                  <span className="block truncate text-sm text-muted">{l.name}</span>
                  {err && <span className="block text-sm text-danger">{err}</span>}
                </span>
                <span className="w-20 text-right tabular-nums">
                  <span className="block text-xs text-muted sm:hidden">{open ? 'In system' : 'Was'}</span>
                  <span className={cn(l.expected !== null && l.expected < 0 && 'text-red-700')}>{l.expected === null ? '–' : qty(l.expected)}</span>
                </span>
                <span className="w-28 text-right">
                  {editable ? (
                    <Input
                      data-count-input
                      aria-label={`Counted ${l.code}`}
                      inputMode="decimal"
                      enterKeyHint="next"
                      placeholder="–"
                      value={draft ?? (l.counted === null ? '' : qty(l.counted))}
                      onChange={(e) => setDrafts((d) => ({ ...d, [l.itemId]: e.target.value }))}
                      onBlur={() => commit(l)}
                      onKeyDown={next}
                      className={cn('text-right tabular-nums', err && 'border-danger')}
                    />
                  ) : (
                    <span className="tabular-nums">{l.counted === null ? <span className="text-sm text-muted">Not counted</span> : qty(l.counted)}</span>
                  )}
                </span>
                <span className="w-28 text-right tabular-nums" data-testid="count-difference">
                  {saving.has(l.itemId) ? (
                    <span className="text-sm text-muted">Saving…</span>
                  ) : l.difference === null ? (
                    <span className="text-sm text-muted">–</span>
                  ) : l.difference === 0 ? (
                    <Badge tone="success">
                      <Check className="size-3" /> Matches
                    </Badge>
                  ) : (
                    <>
                      <span className={cn('block font-semibold', l.difference < 0 ? 'text-red-700' : 'text-success')}>{signed(l.difference)}</span>
                      {l.valueCents !== null && <span className="block text-xs text-muted">{signedCents(l.valueCents)}</span>}
                    </>
                  )}
                </span>
              </div>
            );
          })}
          {shown.length === 0 && (
            <p className="px-5 py-10 text-center text-muted">
              {text.trim() ? `No parts match “${text.trim()}”.` : filter === 'todo' ? 'Every part has been counted.' : filter === 'diff' ? 'No differences.' : 'No parts on this count.'}
            </p>
          )}
        </Card>
      </div>
      {open && (
        <div className="hidden print:block">
          <CountSheet count={c} lines={shown} showing={showing || null} />
        </div>
      )}

      {dialog === 'post' && <PostDialog count={c} changed={changed.length} value={value} onClose={() => setDialog(null)} />}
      {dialog === 'cancel' && <CancelDialog count={c} onClose={() => setDialog(null)} />}
    </>
  );
}

function PostDialog({ count, changed, value, onClose }: { count: StockCountDto; changed: number; value: number; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const post = useStockCountMutation(() => api.post<StockCountDto>(`/stock/counts/${count.id}/post`, {}));
  const counted = count.lines.filter((l) => l.counted !== null).length;
  const uncounted = count.lines.length - counted;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent title={`Post count #${count.number}?`} description={`${count.locationName} stock will be set to what you counted.`}>
        <ul className="mb-4 flex flex-col gap-1 text-sm" data-testid="post-summary">
          <li>
            <span className="font-semibold">{changed}</span> {changed === 1 ? 'part changes' : 'parts change'} in stock ({signedCents(value)} at cost, estimated)
          </li>
          <li>
            <span className="font-semibold">{counted - changed}</span> {counted - changed === 1 ? 'part matches' : 'parts match'}
          </li>
          {uncounted > 0 && (
            <li>
              <span className="font-semibold">{uncounted}</span> not counted: {uncounted === 1 ? 'it stays' : 'they stay'} as {uncounted === 1 ? 'it is' : 'they are'}
            </li>
          )}
        </ul>
        <p className="mb-4 text-sm text-muted">The system is checked again at the moment you post, so the numbers are exact. A posted count can't be changed; a later count or adjustment can correct it.</p>
        {error && <Alert>{error}</Alert>}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Not yet
          </Button>
          <Button disabled={post.isPending} onClick={() => post.mutate(undefined, { onSuccess: onClose, onError: (e) => setError(errorMessage(e)) })}>
            Post count
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CancelDialog({ count, onClose }: { count: StockCountDto; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const cancel = useStockCountMutation(() => api.post<StockCountDto>(`/stock/counts/${count.id}/cancel`, {}));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent title={`Cancel count #${count.number}?`} description="Nothing in stock changes. The count is kept, marked as cancelled, so you can see it was started.">
        {error && <Alert>{error}</Alert>}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Keep counting
          </Button>
          <Button variant="danger" disabled={cancel.isPending} onClick={() => cancel.mutate(undefined, { onSuccess: onClose, onError: (e) => setError(errorMessage(e)) })}>
            Cancel count
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
