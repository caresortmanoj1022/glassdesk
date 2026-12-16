'use client';

import {
  formatCents,
  parseDollarsToCents,
  quantityToMilli,
  STOCK_REASON_KEYS,
  STOCK_REASONS,
  STOCK_REASONS_WITH_COST,
  type StockItemDetailDto,
  type StockReason,
} from '@glassdesk/shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import { qty, useStockMutation } from './use-stock';

const milli = (s: string): number | null => {
  try {
    return quantityToMilli(s.trim());
  } catch {
    return null;
  }
};

/**
 * Stock belongs to one location. When the owner views all locations, ask which one;
 * otherwise it is the location being viewed.
 */
function useLocationChoice(item: StockItemDetailDto) {
  const me = useMe().data;
  const ask = !!me && me.activeLocationId === null;
  const [locationId, setLocationId] = useState(ask ? '' : (item.levels[0]?.locationId ?? ''));
  const field = ask ? (
    <Field label="Location" htmlFor="stock-location">
      <Select id="stock-location" value={locationId} onChange={(e) => setLocationId(e.target.value)}>
        <option value="">Choose a location…</option>
        {item.levels.map((l) => (
          <option key={l.locationId} value={l.locationId}>
            {l.locationName}
          </option>
        ))}
      </Select>
    </Field>
  ) : null;
  const level = item.levels.find((l) => l.locationId === locationId) ?? null;
  return { ask, locationId, field, level };
}

function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-11 rounded-lg border text-sm font-medium',
            value === o.value ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function AdjustStockDialog({ item, onClose }: { item: StockItemDetailDto; onClose: () => void }) {
  const where = useLocationChoice(item);
  const [reason, setReason] = useState<StockReason>('RECEIVED');
  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [cost, setCost] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const dir = STOCK_REASONS[reason].direction === 'either' ? direction : STOCK_REASONS[reason].direction;
  const needsCost = STOCK_REASONS_WITH_COST.includes(reason);
  const m = milli(amount);
  const after = where.level && m !== null && m > 0 ? where.level.onHand + (dir === 'in' ? m : -m) / 1000 : null;

  const save = useStockMutation((body: Record<string, unknown>) => api.post<StockItemDetailDto>('/stock/adjustments', body));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (where.ask && !where.locationId) return setError('Choose the location whose stock changed');
    if (m === null || m <= 0) return setError('Enter a quantity above 0, with up to 3 decimals');
    let unitCostCents: number | undefined;
    if (needsCost) {
      try {
        unitCostCents = parseDollarsToCents(cost);
      } catch {
        return setError('Enter the cost of one unit, e.g. 185.00');
      }
    }
    save.mutate(
      {
        itemId: item.itemId,
        locationId: where.ask ? where.locationId : undefined,
        reason,
        quantity: qty((dir === 'in' ? m : -m) / 1000),
        unitCostCents,
        note: note.trim() || undefined,
      },
      { onSuccess: onClose, onError: (err) => setError(errorMessage(err)) },
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent title={`Adjust stock: ${item.code}`} description={item.name}>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          {where.field}
          <Field label="Reason" htmlFor="stock-reason">
            <Select id="stock-reason" value={reason} onChange={(e) => setReason(e.target.value as StockReason)}>
              {STOCK_REASON_KEYS.map((k) => (
                <option key={k} value={k}>
                  {STOCK_REASONS[k].label}
                </option>
              ))}
            </Select>
          </Field>
          {STOCK_REASONS[reason].direction === 'either' && (
            <Choice
              label="Add or remove"
              value={direction}
              onChange={setDirection}
              options={[
                { value: 'in', label: 'Add to stock' },
                { value: 'out', label: 'Take out of stock' },
              ]}
            />
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={dir === 'in' ? 'Quantity added' : 'Quantity taken out'} htmlFor="stock-qty" hint={item.unit}>
              <Input id="stock-qty" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
            </Field>
            {needsCost && (
              <Field label="Cost of one unit" htmlFor="stock-cost" hint="What you paid, before GST">
                <Input id="stock-cost" inputMode="decimal" placeholder="0.00" value={cost} onChange={(e) => setCost(e.target.value)} />
              </Field>
            )}
          </div>
          <Field label="Note (optional)" htmlFor="stock-note" hint="Supplier, PO number, what happened">
            <Input id="stock-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          {where.level && (
            <p className="text-sm text-muted" data-testid="stock-preview">
              {where.level.locationName}: {qty(where.level.onHand)} in stock{after !== null && <> → <span className="font-semibold text-fg">{qty(after)}</span></>}
              {needsCost && m && cost && (() => {
                try {
                  return ` · ${formatCents(Math.round((parseDollarsToCents(cost) * m) / 1000))} at cost`;
                } catch {
                  return null;
                }
              })()}
            </p>
          )}
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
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

export function LowLevelDialog({ item, onClose }: { item: StockItemDetailDto; onClose: () => void }) {
  const where = useLocationChoice(item);
  const [amount, setAmount] = useState(where.level ? qty(where.level.minQuantity) : '');
  const [error, setError] = useState<string | null>(null);
  const save = useStockMutation((body: Record<string, unknown>) => api.put<StockItemDetailDto>(`/stock/items/${item.itemId}/settings`, body));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (where.ask && !where.locationId) return setError('Choose a location');
    const m = milli(amount || '0');
    if (m === null || m < 0) return setError('Enter 0 or more, with up to 3 decimals');
    save.mutate(
      { locationId: where.ask ? where.locationId : undefined, minQuantity: qty(m / 1000) },
      { onSuccess: onClose, onError: (err) => setError(errorMessage(err)) },
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        title={`Low-stock level: ${item.code}`}
        description="The part shows as low when stock is at or below this number. Use 0 to turn the warning off."
      >
        <form className="flex flex-col gap-4" onSubmit={submit}>
          {where.field}
          <Field label="Warn at" htmlFor="stock-min" hint={item.unit}>
            <Input id="stock-min" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
          </Field>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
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
