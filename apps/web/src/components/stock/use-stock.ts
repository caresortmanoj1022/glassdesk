'use client';

import type { StockCountDto, StockCountSummaryDto, StockItemDetailDto, StockItemDto } from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const stockKeys = {
  all: ['stock'] as const,
  list: (q: string, low: boolean) => ['stock', 'list', q, low] as const,
  item: (id: string) => ['stock', 'item', id] as const,
  counts: ['stock', 'counts'] as const,
  count: (id: string) => ['stock', 'counts', id] as const,
};

export function useStockList(q: string, low: boolean) {
  return useQuery({
    queryKey: stockKeys.list(q, low),
    queryFn: () => {
      const p = new URLSearchParams();
      if (q) p.set('q', q);
      if (low) p.set('low', 'true');
      return api.get<StockItemDto[]>(`/stock?${p.toString()}`);
    },
  });
}

export function useStockItem(itemId: string) {
  return useQuery({ queryKey: stockKeys.item(itemId), queryFn: () => api.get<StockItemDetailDto>(`/stock/items/${itemId}`) });
}

export function useStockMutation<TVars>(fn: (vars: TVars) => Promise<StockItemDetailDto>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (item) => {
      qc.setQueryData(stockKeys.item(item.itemId), item);
      return qc.invalidateQueries({ queryKey: stockKeys.all });
    },
  });
}

/** 2 → "2", 1.5 → "1.5" */
export const qty = (n: number) => String(Number(n.toFixed(3)));

export function useStockCounts() {
  return useQuery({ queryKey: stockKeys.counts, queryFn: () => api.get<StockCountSummaryDto[]>('/stock/counts') });
}

export function useStockCount(id: string) {
  return useQuery({ queryKey: stockKeys.count(id), queryFn: () => api.get<StockCountDto>(`/stock/counts/${id}`) });
}

/**
 * Any change to a count: show the answer at once, then refetch the count and stock (posting
 * changes stock). The refetch matters when rows are saved in quick succession: answers can
 * arrive out of order, and the last one to arrive is not always the newest.
 */
export function useStockCountMutation<TVars>(fn: (vars: TVars) => Promise<StockCountDto>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (count) => {
      qc.setQueryData(stockKeys.count(count.id), count);
      return qc.invalidateQueries({ queryKey: stockKeys.all });
    },
  });
}
