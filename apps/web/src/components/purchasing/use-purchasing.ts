'use client';

import {
  PURCHASE_ORDER_STATUS_LABELS,
  type PurchaseOrderDto,
  type PurchaseOrderStatus,
  type PurchaseOrderSummaryDto,
  type SupplierDetailDto,
  type SupplierDto,
} from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DateTime } from 'luxon';
import { api } from '@/lib/api';
import { DATE } from '@/lib/dates';

export const purchasingKeys = {
  all: ['purchasing'] as const,
  orders: (status: string) => ['purchasing', 'orders', status] as const,
  order: (id: string) => ['purchasing', 'order', id] as const,
  suppliers: (includeDeleted: boolean) => ['purchasing', 'suppliers', includeDeleted] as const,
  supplier: (id: string) => ['purchasing', 'supplier', id] as const,
};

export type OrderFilter = 'open' | 'draft' | 'received' | 'cancelled' | 'all';

export function usePurchaseOrders(status: OrderFilter) {
  return useQuery({ queryKey: purchasingKeys.orders(status), queryFn: () => api.get<PurchaseOrderSummaryDto[]>(`/purchase-orders?status=${status}`) });
}

export function usePurchaseOrder(id: string) {
  return useQuery({ queryKey: purchasingKeys.order(id), queryFn: () => api.get<PurchaseOrderDto>(`/purchase-orders/${id}`) });
}

export function useSuppliers(includeDeleted = false) {
  return useQuery({
    queryKey: purchasingKeys.suppliers(includeDeleted),
    queryFn: () => api.get<SupplierDto[]>(`/suppliers${includeDeleted ? '?includeDeleted=true' : ''}`),
  });
}

export function useSupplier(id: string | null) {
  return useQuery({
    queryKey: purchasingKeys.supplier(id ?? ''),
    queryFn: () => api.get<SupplierDetailDto>(`/suppliers/${id}`),
    enabled: !!id,
  });
}

/** Any change to an order: show it at once, then refresh orders, stock (deliveries) and jobs (parts on order). */
export function useOrderMutation<TVars>(fn: (vars: TVars) => Promise<PurchaseOrderDto>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (order) => {
      qc.setQueryData(purchasingKeys.order(order.id), order);
      return Promise.all([['purchasing'], ['stock'], ['jobs']].map((queryKey) => qc.invalidateQueries({ queryKey })));
    },
  });
}

export function useSupplierMutation<TVars, TResult>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: purchasingKeys.all }) });
}

export const ORDER_STATUS_TONE: Record<PurchaseOrderStatus, 'neutral' | 'primary' | 'success' | 'danger' | 'warning'> = {
  DRAFT: 'neutral',
  ORDERED: 'primary',
  PARTLY_RECEIVED: 'warning',
  RECEIVED: 'success',
  CANCELLED: 'neutral',
};
export const orderStatusLabel = (s: PurchaseOrderStatus) => PURCHASE_ORDER_STATUS_LABELS[s];

/** A calendar day (YYYY-MM-DD), e.g. "23 Dec 2026". */
export const day = (iso: string) => DateTime.fromISO(iso).toFormat(DATE);
