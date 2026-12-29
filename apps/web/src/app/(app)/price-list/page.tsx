'use client';

import { formatCents, ITEM_KIND_LABELS, type CatalogItemDto, type ItemKind } from '@glassdesk/shared';
import { Package, Plus, RotateCcw, Search, Trash2, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ItemForm } from '@/components/catalog/item-form';
import { PriceLevelsPanel, TaxAndDisclaimersPanel } from '@/components/catalog/settings-panels';
import { useCatalogItems, useCatalogMutation, usePriceLevels } from '@/components/catalog/use-catalog';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Input } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan, useUrlSearchText } from '@/lib/queries';
import { cn } from '@/lib/utils';

type Tab = 'items' | 'levels' | 'tax';
const TABS: { value: Tab; label: string }[] = [
  { value: 'items', label: 'Services and parts' },
  { value: 'levels', label: 'Price levels' },
  { value: 'tax', label: 'Tax and disclaimers' },
];
const KINDS: { value: ItemKind | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'SERVICE', label: 'Services' },
  { value: 'PART', label: 'Parts' },
];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-11 shrink-0 rounded-full border px-4 text-sm font-medium',
        active ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
      )}
    >
      {children}
    </button>
  );
}

function ItemsPanel({ canManage }: { canManage: boolean }) {
  const [text, setText] = useUrlSearchText();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<ItemKind | ''>('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [editing, setEditing] = useState<CatalogItemDto | ItemKind | null>(null);
  const levels = usePriceLevels();
  const items = useCatalogItems({ q, kind, includeDeleted });
  const remove = useCatalogMutation((id: string) => api.delete(`/catalog/items/${id}`));
  const restore = useCatalogMutation((id: string) => api.post(`/catalog/items/${id}/restore`));
  const rows = items.data?.pages.flatMap((p) => p.items) ?? [];
  // Non-default levels with their own price, shown as small extra prices on each row.
  const otherLevels = (levels.data ?? []).filter((l) => !l.isDefault);

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            aria-label="Search the price list"
            placeholder="Code, part number or name"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="pl-9"
          />
        </div>
        <div role="group" aria-label="Item type" className="flex gap-2">
          {KINDS.map((k) => (
            <Chip key={k.value} active={kind === k.value} onClick={() => setKind(k.value)}>
              {k.label}
            </Chip>
          ))}
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Button onClick={() => setEditing('SERVICE')}>
              <Plus /> Service
            </Button>
            <Button variant="secondary" onClick={() => setEditing('PART')}>
              <Plus /> Part
            </Button>
          </div>
        )}
      </div>

      {(items.isError || remove.isError || restore.isError) && <Alert>{errorMessage(items.error ?? remove.error ?? restore.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((i) => (
          <div key={i.id} className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-5" data-testid="item-row">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted" title={ITEM_KIND_LABELS[i.kind]}>
              {i.kind === 'PART' ? <Package className="size-5" /> : <Wrench className="size-5" />}
            </span>
            <button
              type="button"
              className="min-w-0 flex-1 text-left disabled:cursor-default"
              onClick={() => setEditing(i)}
              disabled={!canManage || !!i.deletedAt}
            >
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{i.name}</span>
                {!i.isActive && !i.deletedAt && <Badge>Not on new jobs</Badge>}
                {!i.taxable && <Badge>No GST</Badge>}
                {i.deletedAt && <Badge tone="danger">Deleted</Badge>}
              </span>
              <span className="block truncate text-sm text-muted">
                {i.code} · per {i.unit}
              </span>
            </button>
            <span className="text-right">
              <span className="block font-semibold tabular-nums">{formatCents(i.defaultPriceCents)}</span>
              {otherLevels.map((l) => {
                const p = i.prices.find((x) => x.priceTierId === l.id);
                return p ? (
                  <span key={l.id} className="block text-xs text-muted tabular-nums">
                    {l.name} {formatCents(p.priceCents)}
                  </span>
                ) : null;
              })}
            </span>
            {canManage &&
              (i.deletedAt ? (
                <Button variant="ghost" onClick={() => restore.mutate(i.id)}>
                  <RotateCcw /> Restore
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${i.code}`}
                  onClick={() => confirm(`Delete ${i.code} from the price list? Existing jobs keep their lines.`) && remove.mutate(i.id)}
                >
                  <Trash2 />
                </Button>
              ))}
          </div>
        ))}
        {items.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {items.isSuccess && rows.length === 0 && (
          <p className="px-5 py-10 text-center text-muted">{q ? `Nothing on the price list matches “${q}”.` : 'The price list is empty.'}</p>
        )}
      </Card>
      {items.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => items.fetchNextPage()} disabled={items.isFetchingNextPage}>
            {items.isFetchingNextPage ? 'Loading…' : 'Show more'}
          </Button>
        </div>
      )}
      {canManage && (
        <Checkbox className="mt-3" label="Show deleted items" checked={includeDeleted} onChange={(e) => setIncludeDeleted(e.target.checked)} />
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        {editing && (
          <DialogContent
            title={typeof editing === 'string' ? `Add ${ITEM_KIND_LABELS[editing].toLowerCase()}` : `Edit ${editing.code}`}
            className="sm:max-w-2xl"
          >
            <ItemForm
              item={typeof editing === 'string' ? undefined : editing}
              defaultKind={typeof editing === 'string' ? editing : undefined}
              onDone={() => setEditing(null)}
            />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

export default function PriceListPage() {
  const canManage = useCan('catalog.manage');
  const [tab, setTab] = useState<Tab>('items');
  return (
    <>
      <PageHeader
        title="Price list"
        description={
          canManage
            ? 'Services and glass parts with their prices. Prices exclude GST. Changes apply to new job lines only.'
            : 'Services and glass parts with their prices. Only the owner can change prices.'
        }
      />
      <div role="tablist" aria-label="Price list sections" className="mb-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              'relative h-11 shrink-0 px-3 text-sm font-medium text-muted',
              tab === t.value && 'text-fg after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t after:bg-accent',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'items' && <ItemsPanel canManage={canManage} />}
      {tab === 'levels' && <PriceLevelsPanel canManage={canManage} />}
      {tab === 'tax' && <TaxAndDisclaimersPanel canManage={canManage} />}
    </>
  );
}
