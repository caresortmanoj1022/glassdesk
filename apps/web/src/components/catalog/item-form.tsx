'use client';

import { ITEM_KIND_LABELS, parseDollarsToCents, type CatalogItemDto, type ItemKind } from '@glassdesk/shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Checkbox, Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { centsToInput, useCatalogMutation, useDisclaimers, usePriceLevels } from './use-catalog';

interface FormState {
  kind: ItemKind;
  code: string;
  name: string;
  description: string;
  unit: string;
  price: string;
  taxable: boolean;
  trackInventory: boolean;
  disclaimerId: string;
  isActive: boolean;
  /** priceTierId -> dollars text; empty = use the default price */
  levelPrices: Record<string, string>;
}

function initialState(item?: CatalogItemDto, kind: ItemKind = 'SERVICE'): FormState {
  return {
    kind: item?.kind ?? kind,
    code: item?.code ?? '',
    name: item?.name ?? '',
    description: item?.description ?? '',
    unit: item?.unit ?? 'each',
    price: item ? centsToInput(item.defaultPriceCents) : '',
    taxable: item?.taxable ?? true,
    trackInventory: item?.trackInventory ?? kind === 'PART',
    disclaimerId: item?.disclaimerId ?? '',
    isActive: item?.isActive ?? true,
    levelPrices: Object.fromEntries((item?.prices ?? []).map((p) => [p.priceTierId, centsToInput(p.priceCents)])),
  };
}

function toCents(text: string, label: string): number {
  try {
    const v = parseDollarsToCents(text);
    if (v < 0) throw new RangeError();
    return v;
  } catch {
    throw new Error(`${label}: enter an amount like 389.00`);
  }
}

export function ItemForm({ item, defaultKind, onDone }: { item?: CatalogItemDto; defaultKind?: ItemKind; onDone: () => void }) {
  const levels = usePriceLevels();
  const disclaimers = useDisclaimers();
  const [f, setF] = useState<FormState>(() => initialState(item, defaultKind));
  const [error, setError] = useState<string | null>(null);
  const save = useCatalogMutation((body: object) =>
    item ? api.patch<CatalogItemDto>(`/catalog/items/${item.id}`, body) : api.post<CatalogItemDto>('/catalog/items', body),
  );
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    let body: object;
    try {
      if (!f.price.trim()) throw new Error('Enter the price');
      const defaultPriceCents = toCents(f.price, 'Price');
      const prices = (levels.data ?? [])
        .filter((l) => f.levelPrices[l.id]?.trim())
        .map((l) => ({ priceTierId: l.id, priceCents: toCents(f.levelPrices[l.id]!, l.name) }));
      body = {
        kind: f.kind,
        code: f.code,
        name: f.name,
        description: f.description,
        unit: f.unit.trim() || 'each',
        defaultPriceCents,
        taxable: f.taxable,
        trackInventory: f.kind === 'PART' && f.trackInventory,
        disclaimerId: f.disclaimerId || null,
        isActive: f.isActive,
        prices,
      };
    } catch (err) {
      setError((err as Error).message);
      return;
    }
    save.mutate(body, { onSuccess: onDone, onError: (err) => setError(errorMessage(err)) });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <div role="group" aria-label="Item type" className="flex gap-2">
        {(['SERVICE', 'PART'] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={f.kind === k}
            onClick={() => setF({ ...f, kind: k, trackInventory: k === 'PART' })}
            className={cn(
              'h-11 flex-1 rounded-lg border text-sm font-medium',
              f.kind === k ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
            )}
          >
            {ITEM_KIND_LABELS[k]}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
        <Field label={f.kind === 'PART' ? 'Part number' : 'Code'} htmlFor="item-code" hint="Shown on quotes and invoices">
          <Input id="item-code" value={f.code} onChange={set('code')} autoCapitalize="characters" required />
        </Field>
        <Field label="Name" htmlFor="item-name">
          <Input id="item-name" value={f.name} onChange={set('name')} required />
        </Field>
      </div>
      <Field label="Description (optional)" htmlFor="item-desc">
        <textarea
          id="item-desc"
          rows={2}
          value={f.description}
          onChange={set('description')}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Price (CAD, before GST)" htmlFor="item-price">
          <Input id="item-price" inputMode="decimal" placeholder="0.00" value={f.price} onChange={set('price')} required />
        </Field>
        <Field label="Unit" htmlFor="item-unit" hint="each, hour, foot…">
          <Input id="item-unit" value={f.unit} onChange={set('unit')} />
        </Field>
      </div>

      {(levels.data?.length ?? 0) > 0 && (
        <fieldset className="rounded-lg border border-border p-4">
          <legend className="px-1 text-sm font-medium">Price for each price level</legend>
          <p className="mb-3 text-sm text-muted">Leave a level empty to charge the price above.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {levels.data!.map((l) => (
              <Field key={l.id} label={l.name} htmlFor={`level-${l.id}`}>
                <Input
                  id={`level-${l.id}`}
                  inputMode="decimal"
                  placeholder={f.price || '0.00'}
                  value={f.levelPrices[l.id] ?? ''}
                  onChange={(e) => setF({ ...f, levelPrices: { ...f.levelPrices, [l.id]: e.target.value } })}
                />
              </Field>
            ))}
          </div>
        </fieldset>
      )}

      <Field label="Invoice disclaimer" htmlFor="item-disclaimer" hint="Printed on invoices that include this item">
        <Select id="item-disclaimer" value={f.disclaimerId} onChange={set('disclaimerId')}>
          <option value="">None</option>
          {(disclaimers.data ?? []).map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex flex-col">
        <Checkbox label="Charge GST" checked={f.taxable} onChange={(e) => setF({ ...f, taxable: e.target.checked })} />
        {f.kind === 'PART' && (
          <Checkbox
            label="Track stock for this part"
            checked={f.trackInventory}
            onChange={(e) => setF({ ...f, trackInventory: e.target.checked })}
          />
        )}
        <Checkbox
          label="Available on new jobs"
          checked={f.isActive}
          onChange={(e) => setF({ ...f, isActive: e.target.checked })}
        />
      </div>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : item ? 'Save changes' : `Add ${ITEM_KIND_LABELS[f.kind].toLowerCase()}`}
      </Button>
    </form>
  );
}
