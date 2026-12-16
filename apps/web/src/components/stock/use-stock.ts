'use client';

import type { StockItemDetailDto, StockItemDto } from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const stockKeys = {
  all: ['stock'] as const,
  list: (q: string, low: boolean) => ['stock', 'list', q, low] as const,
  item: (id: string) => ['stock', 'item', id] as const,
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
