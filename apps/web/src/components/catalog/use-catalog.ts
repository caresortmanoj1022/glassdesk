'use client';

import type {
  CatalogItemDto,
  DisclaimerDto,
  ItemKind,
  Paginated,
  PriceTierDto,
  TaxRateDto,
} from '@glassdesk/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface ItemFilter {
  q: string;
  kind: ItemKind | '';
  includeDeleted: boolean;
  activeOnly?: boolean;
}

export const catalogKeys = {
  all: ['catalog'] as const,
  items: (f: ItemFilter) => ['catalog', 'items', f] as const,
  tiers: (includeDeleted: boolean) => ['catalog', 'tiers', { includeDeleted }] as const,
  taxRates: ['catalog', 'tax-rates'] as const,
  disclaimers: (includeDeleted: boolean) => ['catalog', 'disclaimers', { includeDeleted }] as const,
};

export function useCatalogItems(filter: ItemFilter, enabled = true) {
  return useInfiniteQuery({
    queryKey: catalogKeys.items(filter),
    initialPageParam: '0',
    queryFn: ({ pageParam }) => {
      const p = new URLSearchParams({ cursor: pageParam });
      if (filter.q) p.set('q', filter.q);
      if (filter.kind) p.set('kind', filter.kind);
      if (filter.includeDeleted) p.set('includeDeleted', 'true');
      if (filter.activeOnly) p.set('activeOnly', 'true');
      return api.get<Paginated<CatalogItemDto>>(`/catalog/items?${p.toString()}`);
    },
    getNextPageParam: (last) => last.nextCursor,
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function usePriceLevels(includeDeleted = false) {
  return useQuery({
    queryKey: catalogKeys.tiers(includeDeleted),
    queryFn: () => api.get<PriceTierDto[]>(`/catalog/price-tiers${includeDeleted ? '?includeDeleted=true' : ''}`),
    staleTime: 60_000,
  });
}

export function useTaxRates() {
  return useQuery({ queryKey: catalogKeys.taxRates, queryFn: () => api.get<TaxRateDto[]>('/catalog/tax-rates') });
}

export function useDisclaimers(includeDeleted = false) {
  return useQuery({
    queryKey: catalogKeys.disclaimers(includeDeleted),
    queryFn: () => api.get<DisclaimerDto[]>(`/catalog/disclaimers${includeDeleted ? '?includeDeleted=true' : ''}`),
  });
}

/** Any price-list change refreshes everything under "catalog" (and customers' price-level names). */
export function useCatalogMutation<TVars, TResult = unknown>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: catalogKeys.all });
      await qc.invalidateQueries({ queryKey: ['customers', 'price-tiers'] });
    },
  });
}

/** 12345 -> "123.45" for an input box. */
export function centsToInput(cents: number | null | undefined): string {
  if (cents == null) return '';
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** 500 -> "5" ; 475 -> "4.75" */
export function bpsToPercent(bps: number): string {
  return (bps / 100).toFixed(2).replace(/\.?0+$/, '');
}
