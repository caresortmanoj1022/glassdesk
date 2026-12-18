'use client';

import type { SalesReportDto, StockValueReportDto, UnpaidReportDto } from '@glassdesk/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useSalesReport(from: string, to: string, enabled = true) {
  return useQuery({
    queryKey: ['reports', 'sales', from, to],
    queryFn: () => api.get<SalesReportDto>(`/reports/sales?${new URLSearchParams({ from, to }).toString()}`),
    enabled,
  });
}

export function useUnpaidReport() {
  return useQuery({ queryKey: ['reports', 'unpaid'], queryFn: () => api.get<UnpaidReportDto>('/reports/unpaid') });
}

export function useStockValueReport() {
  return useQuery({ queryKey: ['reports', 'stock-value'], queryFn: () => api.get<StockValueReportDto>('/reports/stock-value') });
}
