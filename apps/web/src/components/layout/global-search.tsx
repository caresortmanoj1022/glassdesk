'use client';

import { SEARCH_KIND_LABELS, type MeResponse, type Permission, type SearchHitDto, type SearchKind, type SearchResultDto } from '@glassdesk/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Boxes, ClipboardList, ReceiptText, Search, Tags, Truck, Users, X, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

const ICONS: Record<SearchKind, LucideIcon> = { job: ClipboardList, customer: Users, invoice: ReceiptText, item: Tags, order: Truck };

/** Where "See all" goes: the full list, filtered by the same words where the list can be. */
function listHref(kind: SearchKind, q: string): string {
  const query = `?q=${encodeURIComponent(q)}`;
  switch (kind) {
    case 'job':
      return `/jobs${query}`;
    case 'customer':
      return `/customers${query}`;
    case 'invoice':
      return `/invoices${query}`;
    case 'item':
      return `/price-list${query}`;
    case 'order':
      return '/ordering';
  }
}

function hitHref(hit: SearchHitDto, canSeeStock: boolean): string {
  switch (hit.kind) {
    case 'job':
      return `/jobs/${hit.id}`;
    case 'customer':
      return `/customers/${hit.id}`;
    case 'invoice':
      return `/invoices/${hit.id}`;
    case 'item':
      return hit.tracksStock && canSeeStock ? `/stock/${hit.id}` : `/price-list?q=${encodeURIComponent(hit.code ?? '')}`;
    case 'order':
      return `/ordering/${hit.id}`;
  }
}

interface Row {
  key: string;
  href: string;
  hit?: SearchHitDto;
  /** A "See all" row for this kind. */
  all?: SearchKind;
}

/** What placeholder text promises, built from the screens this person can open. */
function placeholderFor(me: MeResponse): string {
  const has = (p: Permission) => me.permissions.includes(p);
  const words = [has('jobs.read') && 'jobs', has('customers.read') && 'customers', has('invoices.read') && 'invoices', has('catalog.read') && 'parts'].filter(Boolean);
  // Three at most, so it fits the box on a tablet.
  return words.length ? `Search ${words.slice(0, 3).join(', ')}…` : 'Search…';
}

/**
 * The search box at the top right. Finds jobs, customers, invoices, price list items and orders
 * as you type, limited to what the person may see. "/" or Ctrl+K jumps to it from anywhere.
 * On phones it is a button that opens the box across the top of the screen.
 */
export function GlobalSearch({ me }: { me: MeResponse }) {
  const router = useRouter();
  const pathname = usePathname();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  /** Phones: the box is hidden behind a button until tapped. */
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const canSeeStock = me.permissions.includes('stock.read');

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 200);
    return () => clearTimeout(t);
  }, [text]);

  const result = useQuery({
    queryKey: ['search', q, me.activeLocationId],
    queryFn: () => api.get<SearchResultDto>(`/search?q=${encodeURIComponent(q)}`),
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const rows = useMemo<Row[]>(() => {
    if (q.length < 2 || !result.data) return [];
    return result.data.groups.flatMap((g) => [
      ...g.hits.map((h) => ({ key: `${h.kind}:${h.id}`, href: hitHref(h, canSeeStock), hit: h })),
      ...(g.more ? [{ key: `all:${g.kind}`, href: listHref(g.kind, q), all: g.kind }] : []),
    ]);
  }, [result.data, q, canSeeStock]);

  useEffect(() => setActive(0), [rows]);

  const close = () => {
    setOpen(false);
    setExpanded(false);
  };

  // Leaving the page closes the box and clears it.
  useEffect(() => {
    setOpen(false);
    setExpanded(false);
    setText('');
  }, [pathname]);

  // "/" or Ctrl/Cmd+K from anywhere that isn't already a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setExpanded(true);
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // A tap or click outside closes the results.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const go = (row: Row) => {
    close();
    router.push(row.href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      close();
      input.current?.blur();
    } else if (e.key === 'ArrowDown' && rows.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % rows.length);
    } else if (e.key === 'ArrowUp' && rows.length) {
      e.preventDefault();
      setActive((i) => (i - 1 + rows.length) % rows.length);
    } else if (e.key === 'Enter' && rows[active]) {
      e.preventDefault();
      go(rows[active]);
    }
  };

  const showPanel = open && text.trim().length > 0;
  const optionId = (i: number) => `${listId}-${i}`;
  let index = -1;

  return (
    <div ref={box} className="md:relative">
      <button
        type="button"
        aria-label="Search"
        onClick={() => {
          setExpanded(true);
          setOpen(true);
          requestAnimationFrame(() => input.current?.focus());
        }}
        className={cn('flex size-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg md:hidden', expanded && 'hidden')}
      >
        <Search className="size-5" />
      </button>

      <div
        className={cn(
          // Phones: a full-width bar over the top of the header. Tablets and up: always in the header.
          'absolute inset-x-0 top-0 z-40 h-16 items-center gap-2 bg-surface px-4 md:static md:flex md:h-auto md:bg-transparent md:px-0',
          expanded ? 'flex' : 'hidden',
        )}
      >
        <div className="relative flex-1 md:w-72 xl:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label="Search everything"
            aria-expanded={showPanel}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showPanel && rows[active] ? optionId(active) : undefined}
            autoComplete="off"
            enterKeyHint="search"
            placeholder={placeholderFor(me)}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className="h-11 w-full rounded-lg border border-border bg-surface-2 pr-3 pl-9 text-base text-fg placeholder:text-muted focus:bg-surface sm:text-sm md:h-10"
          />
          {!text && (
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border px-1.5 text-xs text-muted lg:block">
              /
            </kbd>
          )}
        </div>
        <button type="button" aria-label="Close search" onClick={close} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface-2 md:hidden">
          <X className="size-5" />
        </button>
      </div>

      {showPanel && (
        <div
          className={cn(
            'absolute inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface shadow-lg',
            'md:inset-x-auto md:top-full md:right-0 md:mt-2 md:max-h-[70vh] md:w-[28rem] md:rounded-[var(--radius-card)] md:border',
          )}
        >
          {text.trim().length < 2 ? (
            <p className="px-4 py-3 text-sm text-muted">Keep typing…</p>
          ) : result.isError ? (
            <p className="px-4 py-3 text-sm text-danger">{errorMessage(result.error)}</p>
          ) : !result.data || result.isPlaceholderData ? (
            <p className="px-4 py-3 text-sm text-muted">Searching…</p>
          ) : rows.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted" data-testid="search-empty">
              Nothing matches “{q}”.
            </p>
          ) : (
            <div id={listId} role="listbox" aria-label="Search results" className="py-1">
              {result.data.groups.map((g) => {
                const Icon = ICONS[g.kind];
                return (
                  <div key={g.kind} role="group" aria-label={SEARCH_KIND_LABELS[g.kind]} className="py-1">
                    <p className="px-4 pt-2 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">{SEARCH_KIND_LABELS[g.kind]}</p>
                    {[...g.hits.map((h) => ({ hit: h })), ...(g.more ? [{ hit: undefined }] : [])].map(({ hit }) => {
                      index += 1;
                      const i = index;
                      const row = rows[i];
                      if (!row) return null;
                      const RowIcon = hit?.kind === 'item' && hit.tracksStock && canSeeStock ? Boxes : Icon;
                      return (
                        <Link
                          key={row.key}
                          id={optionId(i)}
                          role="option"
                          aria-selected={i === active}
                          href={row.href}
                          onClick={close}
                          onMouseMove={() => setActive(i)}
                          className={cn('flex min-h-11 items-center gap-3 px-4 py-2', i === active && 'bg-surface-2')}
                        >
                          {hit ? (
                            <>
                              <RowIcon className="size-4 shrink-0 text-muted" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">{hit.title}</span>
                                {hit.detail && <span className="block truncate text-xs text-muted">{hit.detail}</span>}
                              </span>
                            </>
                          ) : (
                            <span className="pl-7 text-sm font-medium text-primary">See all {SEARCH_KIND_LABELS[g.kind].toLowerCase()}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
