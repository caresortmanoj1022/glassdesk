'use client';

import type { InvoiceDto, InvoiceStatus, InvoiceSummaryDto, Paginated } from '@glassdesk/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { jobKeys } from '@/components/jobs/use-jobs';

export interface InvoiceFilter {
  q: string;
  status: InvoiceStatus[];
  overdue: boolean;
}

export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (f: InvoiceFilter) => ['invoices', 'list', f] as const,
  detail: (id: string) => ['invoices', 'detail', id] as const,
};

export function useInvoices(filter: InvoiceFilter) {
  return useInfiniteQuery({
    queryKey: invoiceKeys.list(filter),
    initialPageParam: '0',
    queryFn: ({ pageParam }) => {
      const p = new URLSearchParams({ cursor: pageParam });
      if (filter.q) p.set('q', filter.q);
      if (filter.status.length) p.set('status', filter.status.join(','));
      if (filter.overdue) p.set('overdue', 'true');
      return api.get<Paginated<InvoiceSummaryDto>>(`/invoices?${p.toString()}`);
    },
    getNextPageParam: (last) => last.nextCursor,
    placeholderData: (prev) => prev,
  });
}

export function useInvoice(id: string) {
  return useQuery({ queryKey: invoiceKeys.detail(id), queryFn: () => api.get<InvoiceDto>(`/invoices/${id}`), enabled: !!id });
}

/** Issuing or voiding an invoice also changes the job's status. */
export function useInvoiceMutation<TVars>(fn: (vars: TVars) => Promise<InvoiceDto>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (inv) => {
      qc.setQueryData(invoiceKeys.detail(inv.id), inv);
      await Promise.all([qc.invalidateQueries({ queryKey: invoiceKeys.all }), qc.invalidateQueries({ queryKey: jobKeys.all })]);
    },
  });
}
