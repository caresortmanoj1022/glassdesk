'use client';

import type {
  CustomerDto,
  CustomerHistoryDto,
  CustomerSummaryDto,
  CustomerType,
  Paginated,
  PriceTierOption,
} from '@glassdesk/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface CustomerFilter {
  q: string;
  type: CustomerType | '';
  includeDeleted: boolean;
}

export const customerKeys = {
  all: ['customers'] as const,
  list: (f: CustomerFilter) => ['customers', 'list', f] as const,
  detail: (id: string) => ['customers', 'detail', id] as const,
  history: (id: string) => ['customers', 'history', id] as const,
  tiers: ['customers', 'price-tiers'] as const,
};

export function useCustomers(filter: CustomerFilter) {
  return useInfiniteQuery({
    queryKey: customerKeys.list(filter),
    initialPageParam: '0',
    queryFn: ({ pageParam }) => {
      const p = new URLSearchParams({ cursor: pageParam });
      if (filter.q) p.set('q', filter.q);
      if (filter.type) p.set('type', filter.type);
      if (filter.includeDeleted) p.set('includeDeleted', 'true');
      return api.get<Paginated<CustomerSummaryDto>>(`/customers?${p.toString()}`);
    },
    getNextPageParam: (last) => last.nextCursor,
    placeholderData: (prev) => prev,
  });
}

export function useCustomer(id: string) {
  return useQuery({ queryKey: customerKeys.detail(id), queryFn: () => api.get<CustomerDto>(`/customers/${id}`), enabled: !!id });
}

export function useCustomerHistory(id: string) {
  return useQuery({
    queryKey: customerKeys.history(id),
    queryFn: () => api.get<CustomerHistoryDto>(`/customers/${id}/history`),
  });
}

export function usePriceTiers() {
  return useQuery({
    queryKey: customerKeys.tiers,
    queryFn: () => api.get<PriceTierOption[]>('/customers/price-tiers'),
    staleTime: 5 * 60_000,
  });
}

/** Any customer or vehicle change refreshes the list and the open customer. */
export function useCustomerMutation<TVars, TResult = unknown>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }) });
}
