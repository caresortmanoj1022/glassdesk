'use client';

import { formatCents, PAYMENT_METHOD_LABELS, type InvoiceDto } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { ArrowLeft, Ban, ClipboardList, FileDown, Printer, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { InvoiceStatusBadge } from '@/components/invoices/status-badge';
import { useInvoice, useInvoiceMutation } from '@/components/invoices/use-invoices';
import { ClientLogo } from '@/components/layout/app-shell';
import { ReceivePaymentDialog } from '@/components/payments/receive-payment-dialog';
import { VoidPaymentDialog } from '@/components/payments/void-payment-dialog';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useCan } from '@/lib/queries';
import { DATE, DATE_TIME } from '@/lib/dates';

const day = (iso: string) => DateTime.fromISO(iso).toFormat(DATE);
const qty = (q: string) => q.replace(/\.?0+$/, '') || '0';

function VoidDialog({ inv, onClose }: { inv: InvoiceDto; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const voidIt = useInvoiceMutation((r: string) => api.post<InvoiceDto>(`/invoices/${inv.id}/void`, { reason: r }));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        title={`Void invoice #${inv.number}?`}
        description="The invoice stays on record marked void, and its number is not used again. The job goes back to completed so it can be fixed and invoiced again."
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            voidIt.mutate(reason, { onSuccess: onClose });
          }}
        >
          <Field label="Reason" htmlFor="void-reason">
            <textarea
              id="void-reason"
              rows={2}
              required
              minLength={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Wrong PO number"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-base sm:text-sm"
            />
          </Field>
          {voidIt.isError && <Alert>{errorMessage(voidIt.error)}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Keep it
            </Button>
            <Button type="submit" variant="danger" disabled={voidIt.isPending || reason.trim().length < 3}>
              Void invoice
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The invoice as the customer sees it. Prints on one page per invoice from the browser. */
function Paper({ inv }: { inv: InvoiceDto }) {
  const meta: [string, string | null][] = [
    ['Invoice', `#${inv.number}`],
    ['Date', day(inv.issueDate)],
    ['Due', inv.dueDate === inv.issueDate ? 'On receipt' : day(inv.dueDate)],
    ['PO number', inv.poNumber],
    ['Job', `#${inv.jobNumber}`],
  ];
  return (
    <article className="relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-white p-6 text-[#111] sm:p-10 print:border-0 print:p-0" data-testid="invoice-paper">
      {inv.status === 'VOID' && (
        <span className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -rotate-12 rounded-lg border-4 border-red-600/60 px-6 py-2 text-5xl font-bold tracking-widest text-red-600/60">
          VOID
        </span>
      )}
      <header className="flex flex-col gap-6 sm:flex-row sm:justify-between">
        <div className="text-sm leading-relaxed">
          <ClientLogo className="mb-3 h-12" />
          <p className="font-semibold">{inv.issuer.businessName}</p>
          <p>{inv.issuer.locationName}</p>
          {inv.issuer.addressLines.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {inv.issuer.phone && <p>{inv.issuer.phone}</p>}
          {inv.issuer.email && <p>{inv.issuer.email}</p>}
          {inv.businessGstNumber && <p className="mt-1">GST No. {inv.businessGstNumber}</p>}
        </div>
        <div className="sm:text-right">
          <h2 className="text-3xl font-bold tracking-tight text-[#0c1c4f]">INVOICE</h2>
          <dl className="mt-3 grid grid-cols-[auto_auto] justify-start gap-x-4 gap-y-1 text-sm sm:justify-end">
            {meta
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-[#555]">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
          </dl>
        </div>
      </header>

      <section className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
        <div>
          <h3 className="mb-1 text-xs font-semibold tracking-wide text-[#555] uppercase">Bill to</h3>
          <p className="font-semibold">{inv.billToName}</p>
          {inv.billToAddress?.split('\n').map((l) => (
            <p key={l}>{l}</p>
          ))}
          {inv.billToEmail && <p>{inv.billToEmail}</p>}
          {inv.customerGstNumber && <p className="mt-1">GST No. {inv.customerGstNumber}</p>}
        </div>
        {(inv.vehicleDescription || inv.vin) && (
          <div>
            <h3 className="mb-1 text-xs font-semibold tracking-wide text-[#555] uppercase">Vehicle</h3>
            {inv.vehicleDescription && <p className="font-semibold">{inv.vehicleDescription}</p>}
            {inv.vin && <p>VIN {inv.vin}</p>}
          </div>
        )}
      </section>

      <table className="mt-8 w-full text-sm">
        <thead>
          <tr className="border-b-2 border-[#0c1c4f] text-left text-xs tracking-wide text-[#555] uppercase">
            <th className="py-2 pr-2 font-semibold">Description</th>
            <th className="w-14 py-2 pr-2 text-right font-semibold">Qty</th>
            <th className="hidden w-24 py-2 pr-2 text-right font-semibold sm:table-cell print:table-cell">Price</th>
            <th className="w-24 py-2 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {inv.lines.map((l) => (
            <tr key={l.id} className="border-b border-[#ddd] align-top" data-testid="invoice-line">
              <td className="py-2 pr-2">
                {l.description}
                <span className="block text-xs text-[#666]">
                  {[l.code, l.taxable ? `${l.taxCode ?? 'Tax'} ${l.taxRateBps / 100}%` : 'No GST'].filter(Boolean).join(' · ')}
                </span>
              </td>
              <td className="py-2 pr-2 text-right tabular-nums">{qty(l.quantity)}</td>
              <td className="hidden py-2 pr-2 text-right tabular-nums sm:table-cell print:table-cell">{formatCents(l.unitPriceCents)}</td>
              <td className="py-2 text-right tabular-nums">{formatCents(l.lineSubtotalCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-4 ml-auto grid w-full max-w-72 grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm tabular-nums">
        <dt>Subtotal</dt>
        <dd className="text-right">{formatCents(inv.subtotalCents)}</dd>
        {inv.taxBreakdown.map((t) => (
          <div key={`${t.taxCode}-${t.taxRateBps}`} className="contents">
            <dt>
              {t.taxCode ?? 'Tax'} {t.taxRateBps / 100}%
            </dt>
            <dd className="text-right">{formatCents(t.taxCents)}</dd>
          </div>
        ))}
        <dt className="border-t-2 border-[#0c1c4f] pt-1 font-bold">Total (CAD)</dt>
        <dd className="border-t-2 border-[#0c1c4f] pt-1 text-right font-bold" data-testid="invoice-total">
          {formatCents(inv.totalCents)}
        </dd>
        {inv.amountPaidCents > 0 && (
          <>
            <dt>Paid</dt>
            <dd className="text-right">−{formatCents(inv.amountPaidCents)}</dd>
          </>
        )}
        {inv.status !== 'VOID' && (
          <>
            <dt className="font-semibold">Balance due</dt>
            <dd className="text-right font-semibold">{formatCents(inv.balanceCents)}</dd>
          </>
        )}
      </dl>

      {inv.notes && <p className="mt-8 text-sm whitespace-pre-line">{inv.notes}</p>}
      {inv.disclaimerText && <p className="mt-8 border-t border-[#ddd] pt-4 text-xs leading-relaxed whitespace-pre-line text-[#555]">{inv.disclaimerText}</p>}
    </article>
  );
}

export default function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const invoice = useInvoice(id);
  const [voiding, setVoiding] = useState(false);
  const [paying, setPaying] = useState(false);
  const canTakePayments = useCan('payments.write');
  const [voidPayment, setVoidPayment] = useState<InvoiceDto['payments'][number] | null>(null);

  if (invoice.isPending) return <p className="text-muted">Loading…</p>;
  if (invoice.isError) return <Alert>{errorMessage(invoice.error)}</Alert>;
  const inv = invoice.data;

  return (
    <>
      <div className="print:hidden">
        <Link href="/invoices" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
          <ArrowLeft className="size-4" /> Invoices
        </Link>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h1 className="mr-2 text-2xl font-semibold">Invoice #{inv.number}</h1>
          <InvoiceStatusBadge status={inv.status} overdue={inv.overdue} />
          <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
            {inv.canPay && (
              <Button onClick={() => setPaying(true)}>
                <Wallet /> Record payment
              </Button>
            )}
            <Button variant={inv.canPay ? 'secondary' : 'primary'} asChild>
              <a href={`/api/invoices/${inv.id}/pdf`} download>
                <FileDown /> Download PDF
              </a>
            </Button>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer /> Print
            </Button>
            <Button variant="secondary" asChild>
              <Link href={`/jobs/${inv.jobId}`}>
                <ClipboardList /> Job #{inv.jobNumber}
              </Link>
            </Button>
            {inv.canVoid && (
              <Button variant="ghost" className="text-danger" onClick={() => setVoiding(true)}>
                <Ban /> Void
              </Button>
            )}
          </div>
        </div>
        {inv.status === 'VOID' && (
          <p className="mb-4 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
            Voided {inv.voidedAt ? DateTime.fromISO(inv.voidedAt).toFormat(DATE_TIME) : ''}
            {inv.voidedBy ? ` by ${inv.voidedBy.name}` : ''}: {inv.voidReason}
          </p>
        )}
      </div>
      <Paper inv={inv} />
      <p className="mt-3 text-xs text-muted print:hidden">
        Issued by {inv.createdBy?.name ?? 'someone'} on {DateTime.fromISO(inv.createdAt).toFormat(DATE_TIME)}. Invoices cannot be edited; void and re-issue to correct one.
      </p>
      {inv.payments.length > 0 && (
        <section className="mt-6 print:hidden" aria-labelledby="payments-title">
          <h2 id="payments-title" className="mb-2 text-base font-semibold">
            Payments
          </h2>
          <ul className="divide-y divide-border rounded-[var(--radius-card)] border border-border bg-surface text-sm">
            {inv.payments.map((p) => (
              <li key={p.paymentId} className="flex flex-wrap items-center gap-3 px-4 py-3" data-testid="invoice-payment">
                <span className="min-w-0 flex-1">
                  <span className={p.voided ? 'text-muted line-through' : 'font-medium'}>
                    {formatCents(p.amountCents)} by {PAYMENT_METHOD_LABELS[p.method].toLowerCase()}
                  </span>
                  <span className="block text-muted">
                    {[
                      DateTime.fromISO(p.receivedAt).toFormat(DATE),
                      p.reference && `ref ${p.reference}`,
                      p.paymentAmountCents !== p.amountCents && `part of a ${formatCents(p.paymentAmountCents)} payment`,
                      p.voided && 'void',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                {!p.voided && canTakePayments && (
                  <Button variant="ghost" size="sm" className="text-danger" onClick={() => setVoidPayment(p)}>
                    Void payment
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {voiding && <VoidDialog inv={inv} onClose={() => setVoiding(false)} />}
      {paying && <ReceivePaymentDialog customerId={inv.customerId} customerName={inv.billToName} mode={{ kind: 'new', invoiceId: inv.id }} onClose={() => setPaying(false)} />}
      {voidPayment && (
        <VoidPaymentDialog paymentId={voidPayment.paymentId} amountCents={voidPayment.paymentAmountCents} onClose={() => setVoidPayment(null)} />
      )}
    </>
  );
}
