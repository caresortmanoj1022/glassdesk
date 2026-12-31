'use client';

import { APP_CONFIG, formatCents, parseDollarsToCents, PAYMENT_METHOD_LABELS, PAYMENT_METHODS, type PaymentDto, type PaymentMethod } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { useEffect, useMemo, useState } from 'react';
import { centsToInput } from '@/components/catalog/use-catalog';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, Input, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { useOpenInvoices, usePaymentMutation } from './use-payments';
import { DateField } from '@/components/ui/date-field';
import { DATE } from '@/lib/dates';

const toCents = (s: string): number | null => {
  if (!s.trim()) return 0;
  try {
    const c = parseDollarsToCents(s);
    return c >= 0 ? c : null;
  } catch {
    return null;
  }
};
const toInput = (c: number) => centsToInput(c);

export type ReceiveMode =
  /** New money in. `invoiceId` limits it to one invoice (from the invoice page). */
  | { kind: 'new'; invoiceId?: string }
  /** Spend the credit left on an earlier payment. */
  | { kind: 'apply'; payment: PaymentDto };

/**
 * Take a payment and spread it over the customer's unpaid invoices, oldest first unless
 * someone changes the amounts. What is not applied stays on the account as credit.
 */
export function ReceivePaymentDialog({
  customerId,
  customerName,
  mode,
  onClose,
}: {
  customerId: string;
  customerName: string;
  mode: ReceiveMode;
  onClose: () => void;
}) {
  const open = useOpenInvoices(customerId);
  const invoices = useMemo(
    () => (open.data ?? []).filter((i) => mode.kind === 'apply' || !mode.invoiceId || i.id === mode.invoiceId),
    [open.data, mode],
  );
  const owingTotal = invoices.reduce((s, i) => s + i.balanceCents, 0);

  // Money lands in one shop's till. Normally that is the location being viewed; the owner
  // viewing all locations has to say which shop took it.
  const me = useMe().data;
  const askLocation = mode.kind === 'new' && !!me && me.activeLocationId === null;
  const [locationId, setLocationId] = useState('');
  const showLocation = askLocation || new Set(invoices.map((i) => i.locationId)).size > 1;

  const [method, setMethod] = useState<PaymentMethod>('CHEQUE');
  const [amount, setAmount] = useState('');
  // "Today" and a back-dated day are the shop's days, not the device's.
  const zone =
    me?.locations.find((l) => l.id === (askLocation ? locationId : me.activeLocationId))?.timezone ?? APP_CONFIG.defaultTimezone;
  const [date, setDate] = useState(DateTime.now().setZone(APP_CONFIG.defaultTimezone).toISODate()!);
  const [reference, setReference] = useState('');
  const [alloc, setAlloc] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const available = mode.kind === 'apply' ? mode.payment.unappliedCents : toCents(amount);

  /** Fill the oldest invoices first with what is available. */
  const fill = (cents: number) => {
    let left = cents;
    const next: Record<string, string> = {};
    for (const i of invoices) {
      const take = Math.min(left, i.balanceCents);
      next[i.id] = take > 0 ? toInput(take) : '';
      left -= take;
    }
    setAlloc(next);
  };

  // Start with the amount owing (or the credit), spread oldest first.
  useEffect(() => {
    if (!open.isSuccess) return;
    if (mode.kind === 'apply') fill(mode.payment.unappliedCents);
    else {
      // Paying one invoice: it was most likely paid at that invoice's shop.
      if (mode.invoiceId && invoices[0]) setLocationId(invoices[0].locationId);
      setAmount(owingTotal ? toInput(owingTotal) : '');
      fill(owingTotal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the invoices arrive
  }, [open.isSuccess]);

  const parsed = invoices.map((i) => ({ i, cents: toCents(alloc[i.id] ?? '') }));
  const applied = parsed.reduce((s, p) => s + (p.cents ?? 0), 0);
  const bad = parsed.find((p) => p.cents === null || (p.cents ?? 0) > p.i.balanceCents);
  const leftover = available !== null ? available - applied : null;

  const save = usePaymentMutation((_: void) => {
    const allocations = parsed.filter((p) => (p.cents ?? 0) > 0).map((p) => ({ invoiceId: p.i.id, amountCents: p.cents! }));
    if (mode.kind === 'apply') return api.post<PaymentDto>(`/payments/${mode.payment.id}/apply`, { allocations });
    const today = date === DateTime.now().setZone(zone).toISODate();
    return api.post<PaymentDto>('/payments', {
      customerId,
      locationId: askLocation ? locationId : undefined,
      method,
      amountCents: available,
      // A past date is recorded at midday so it stays on that day in any time zone nearby.
      receivedAt: today ? undefined : DateTime.fromISO(`${date}T12:00`, { zone }).toISO(),
      reference: reference || null,
      allocations,
    });
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (askLocation && !locationId) return setError('Choose the location that received the payment');
    if (available === null || (mode.kind === 'new' && available <= 0)) return setError('Enter the amount received');
    if (bad) return setError(`Invoice #${bad.i.number}: enter at most ${formatCents(bad.i.balanceCents)}`);
    if (leftover !== null && leftover < 0) return setError('The amounts for the invoices add up to more than the payment');
    if (mode.kind === 'apply' && applied === 0) return setError('Enter an amount for at least one invoice');
    save.mutate(undefined, { onSuccess: onClose, onError: (err) => setError(errorMessage(err)) });
  }

  const title = mode.kind === 'apply' ? `Use credit from ${customerName}` : `Receive payment from ${customerName}`;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent title={title} className="sm:max-w-xl">
        <form className="flex flex-col gap-4" onSubmit={submit}>
          {mode.kind === 'new' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Amount received" htmlFor="pay-amount">
                <Input
                  id="pay-amount"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    const c = toCents(e.target.value);
                    if (!touched && c !== null) fill(c);
                  }}
                />
              </Field>
              <Field label="Method" htmlFor="pay-method">
                <Select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {PAYMENT_METHOD_LABELS[m]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Date received" htmlFor="pay-date">
                <DateField id="pay-date" value={date} max={DateTime.now().toISODate()!} onChange={setDate} />
              </Field>
              <Field label="Reference (optional)" htmlFor="pay-ref" hint="Cheque number, e-transfer reference">
                <Input id="pay-ref" value={reference} maxLength={100} onChange={(e) => setReference(e.target.value)} />
              </Field>
              {askLocation && (
                <Field label="Received at" htmlFor="pay-location" hint="The shop that took the money">
                  <Select id="pay-location" value={locationId} onChange={(e) => setLocationId(e.target.value)}>
                    <option value="">Choose a location…</option>
                    {me.locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>
          ) : (
            <p className="text-sm">
              {formatCents(mode.payment.unappliedCents)} of the {PAYMENT_METHOD_LABELS[mode.payment.method].toLowerCase()} payment from{' '}
              {DateTime.fromISO(mode.payment.receivedAt, { zone }).toFormat(DATE)} is not used yet.
            </p>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Apply to invoices</h3>
              {invoices.length > 1 && available !== null && (
                <Button type="button" variant="ghost" size="sm" onClick={() => {
                    setTouched(false);
                    fill(available);
                  }}>
                  Fill oldest first
                </Button>
              )}
            </div>
            {open.isPending && <p className="text-sm text-muted">Loading invoices…</p>}
            {open.isError && <Alert>Could not load the unpaid invoices: {errorMessage(open.error)}</Alert>}
            {open.isSuccess && invoices.length === 0 && <p className="text-sm text-muted">No unpaid invoices. The whole amount will be kept as credit.</p>}
            <ul className="divide-y divide-border rounded-lg border border-border">
              {invoices.map((i) => (
                <li key={i.id} className="flex items-center gap-3 px-3 py-2" data-testid="pay-invoice">
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="font-medium">#{i.number}</span>
                    {showLocation && ` · ${i.locationCode}`} · {DateTime.fromISO(i.issueDate).toFormat(DATE)}
                    {i.poNumber && ` · PO ${i.poNumber}`}
                    <span className="block text-muted">{formatCents(i.balanceCents)} owing</span>
                  </span>
                  <Input
                    aria-label={`Amount for invoice #${i.number}`}
                    inputMode="decimal"
                    className="w-28 text-right"
                    value={alloc[i.id] ?? ''}
                    placeholder="0.00"
                    onChange={(e) => {
                      setTouched(true);
                      setAlloc({ ...alloc, [i.id]: e.target.value });
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>

          <dl className="grid grid-cols-[1fr_auto] gap-1 text-sm tabular-nums">
            <dt>Applied to invoices</dt>
            <dd className="text-right">{formatCents(applied)}</dd>
            {leftover !== null && leftover > 0 && (
              <>
                <dt className="text-muted">{mode.kind === 'apply' ? 'Credit still left' : 'Kept as credit on the account'}</dt>
                <dd className="text-right text-muted" data-testid="pay-credit">
                  {formatCents(leftover)}
                </dd>
              </>
            )}
          </dl>

          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            {/* Until the invoices load, saving would quietly keep the whole amount as credit. */}
            <Button type="submit" disabled={save.isPending || !open.isSuccess}>
              {mode.kind === 'apply' ? 'Apply credit' : 'Save payment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
