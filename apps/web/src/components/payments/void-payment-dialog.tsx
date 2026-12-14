'use client';

import { formatCents, type PaymentDto } from '@glassdesk/shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { usePaymentMutation } from './use-payments';

/** Void a payment entered by mistake or a cheque that bounced. Every invoice it paid owes again. */
export function VoidPaymentDialog({ paymentId, amountCents, invoiceCount, onClose }: { paymentId: string; amountCents: number; invoiceCount?: number; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const voidIt = usePaymentMutation((r: string) => api.post<PaymentDto>(`/payments/${paymentId}/void`, { reason: r }));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        title={`Void the ${formatCents(amountCents)} payment?`}
        description={`It stays on record marked void, and ${invoiceCount && invoiceCount > 1 ? `the ${invoiceCount} invoices it paid` : 'what it paid'} will owe that money again.`}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            voidIt.mutate(reason, { onSuccess: onClose });
          }}
        >
          <Field label="Reason" htmlFor="void-pay-reason">
            <textarea
              id="void-pay-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Cheque bounced"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
            />
          </Field>
          {voidIt.isError && <Alert>{errorMessage(voidIt.error)}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Keep it
            </Button>
            <Button type="submit" variant="danger" disabled={voidIt.isPending || reason.trim().length < 3}>
              Void payment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
