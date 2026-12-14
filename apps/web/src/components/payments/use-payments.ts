'use client';

import type { InvoiceSummaryDto, Paginated, PaymentDto } from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customerKeys } from '@/components/customers/use-customers';
import { invoiceKeys } from '@/components/invoices/use-invoices';
import { jobKeys } from '@/components/jobs/use-jobs';
import { api } from '@/lib/api';

export const paymentKeys = {
  all: ['payments'] as const,
  forCustomer: (id: string) => ['payments', 'customer', id] as const,
};

export function useCustomerPayments(customerId: string, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.forCustomer(customerId),
    queryFn: () => api.get<Paginated<PaymentDto>>(`/payments?customerId=${customerId}`),
    enabled: enabled && !!customerId,
  });
}

/** Invoices of a customer with money owing, oldest first (the order payments fill them). */
export function useOpenInvoices(customerId: string) {
  return useQuery({
    queryKey: [...invoiceKeys.all, 'open', customerId],
    queryFn: async () => {
      const page = await api.get<Paginated<InvoiceSummaryDto>>(`/invoices?customerId=${customerId}&status=ISSUED,PARTIALLY_PAID`);
      return [...page.items].sort((a, b) => a.issueDate.localeCompare(b.issueDate) || a.number - b.number);
    },
    enabled: !!customerId,
  });
}

/** A payment changes invoices, jobs, the customer's balance and the payment lists. */
export function usePaymentMutation<TVars>(fn: (vars: TVars) => Promise<PaymentDto>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      Promise.all(
        [paymentKeys.all, invoiceKeys.all, jobKeys.all, customerKeys.all].map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  });
}
