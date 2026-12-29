import { formatCents, STATEMENT_AGING_BUCKETS, STATEMENT_AGING_LABELS, type StatementDto } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import Link from 'next/link';
import { ClientLogo } from '@/components/layout/app-shell';
import { cn } from '@/lib/utils';
import { DATE } from '@/lib/dates';

const day = (iso: string) => DateTime.fromISO(iso).toFormat(DATE);
export const monthLabel = (m: string) => DateTime.fromISO(`${m}-01`).toFormat('LLLL yyyy');
/** Negative balances are credit: show them as "CR" the way accounts read them. */
export const balance = (c: number) => (c < 0 ? `${formatCents(-c)} CR` : formatCents(c));

/** A customer's statement as it prints. Used by the statement page and by printing every account's at once. */
export function StatementPaper({ s, className }: { s: StatementDto; className?: string }) {
  const meta: [string, string | null][] = [
    ['Statement date', day(s.statementDate)],
    ['Period', `${day(s.periodStart)} – ${day(s.statementDate)}`],
    ['Terms', s.customer.paymentTermsDays ? `Net ${s.customer.paymentTermsDays} days` : 'Due on receipt'],
    ['Locations', s.locations.map((l) => l.name).join(', ') || null],
  ];
  const owing = s.openInvoices.length > 0;
  const anyPo = s.openInvoices.some((i) => i.poNumber);
  return (
    <article className={cn('rounded-[var(--radius-card)] border border-border bg-white p-6 text-[#111] sm:p-10 print:border-0 print:p-0', className)} data-testid="statement-paper">
      <header className="flex flex-col gap-6 sm:flex-row sm:justify-between">
        <div className="text-sm leading-relaxed">
          <ClientLogo className="mb-3 h-12" />
          <p className="font-semibold">{s.issuer.businessName}</p>
          {s.issuer.addressLines.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {s.issuer.phone && <p>{s.issuer.phone}</p>}
          {s.issuer.email && <p>{s.issuer.email}</p>}
          {s.issuer.gstNumber && <p className="mt-1">GST No. {s.issuer.gstNumber}</p>}
        </div>
        <div className="sm:text-right">
          <h2 className="text-3xl font-bold tracking-tight text-[#0c1c4f]">STATEMENT</h2>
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

      <section className="mt-8 grid gap-6 text-sm sm:grid-cols-2 print:mt-5">
        <div>
          <h3 className="mb-1 text-xs font-semibold tracking-wide text-[#555] uppercase">Account</h3>
          <p className="font-semibold">{s.customer.name}</p>
          {s.customer.addressLines.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {s.customer.email && <p>{s.customer.email}</p>}
          {s.customer.gstNumber && <p className="mt-1">GST No. {s.customer.gstNumber}</p>}
        </div>
        <div className="self-start rounded-lg border-2 border-[#0c1c4f] p-4 sm:ml-auto sm:min-w-64">
          <p className="text-xs font-semibold tracking-wide text-[#555] uppercase">Amount due</p>
          <p className="text-2xl font-bold tabular-nums" data-testid="statement-due">
            {balance(s.closingBalanceCents)}
          </p>
          <p className="text-xs text-[#555]">as of {day(s.statementDate)}</p>
        </div>
      </section>

      <h3 className="mt-8 mb-2 font-semibold print:mt-5">Account activity</h3>
      <table className="w-full text-sm tabular-nums print:[&_td]:py-1.5">
        <thead>
          <tr className="border-b-2 border-[#0c1c4f] text-left text-xs tracking-wide text-[#555] uppercase">
            <th className="w-28 py-2 pr-2 font-semibold">Date</th>
            <th className="py-2 pr-2 font-semibold">Description</th>
            <th className="w-24 py-2 pr-2 text-right font-semibold">Charges</th>
            <th className="w-24 py-2 pr-2 text-right font-semibold">Payments</th>
            <th className="w-28 py-2 text-right font-semibold">Balance</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-[#ddd]">
            <td className="py-2 pr-2">{day(s.periodStart)}</td>
            <td className="py-2 pr-2 font-medium">Balance brought forward</td>
            <td />
            <td />
            <td className="py-2 text-right">{balance(s.openingBalanceCents)}</td>
          </tr>
          {s.activity.map((l) => (
            <tr key={`${l.kind}-${l.id}`} className="border-b border-[#ddd]" data-testid="statement-line">
              <td className="py-2 pr-2">{day(l.date)}</td>
              <td className="py-2 pr-2">
                {l.kind === 'INVOICE' ? (
                  <Link href={`/invoices/${l.id}`} className="hover:underline print:no-underline">
                    {l.description}
                  </Link>
                ) : (
                  l.description
                )}
              </td>
              <td className="py-2 pr-2 text-right">{l.chargeCents ? formatCents(l.chargeCents) : ''}</td>
              <td className="py-2 pr-2 text-right">{l.creditCents ? formatCents(l.creditCents) : ''}</td>
              <td className="py-2 text-right">{balance(l.balanceCents)}</td>
            </tr>
          ))}
          {s.activity.length === 0 && (
            <tr className="border-b border-[#ddd]">
              <td />
              <td colSpan={4} className="py-2 text-[#555]">
                No invoices or payments in {monthLabel(s.month)}.
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr className="font-bold">
            <td className="py-2 pr-2" />
            <td className="py-2 pr-2">Balance at {day(s.statementDate)}</td>
            <td className="py-2 pr-2 text-right">{formatCents(s.chargesCents)}</td>
            <td className="py-2 pr-2 text-right">{formatCents(s.creditsCents)}</td>
            <td className="py-2 text-right" data-testid="statement-closing">
              {balance(s.closingBalanceCents)}
            </td>
          </tr>
        </tfoot>
      </table>

      <h3 className="mt-8 mb-2 font-semibold print:mt-5">Unpaid invoices</h3>
      {owing ? (
        <table className="w-full text-sm tabular-nums print:[&_td]:py-1.5">
          <thead>
            <tr className="border-b-2 border-[#0c1c4f] text-left text-xs tracking-wide text-[#555] uppercase">
              <th className="py-2 pr-2 font-semibold">Invoice</th>
              {anyPo && <th className="hidden py-2 pr-2 font-semibold sm:table-cell print:table-cell">PO</th>}
              <th className="w-28 py-2 pr-2 font-semibold">Date</th>
              <th className="w-28 py-2 pr-2 font-semibold">Due</th>
              <th className="hidden w-24 py-2 pr-2 text-right font-semibold sm:table-cell print:table-cell">Total</th>
              <th className="w-24 py-2 text-right font-semibold">Owing</th>
            </tr>
          </thead>
          <tbody>
            {s.openInvoices.map((i) => (
              <tr key={i.id} className="border-b border-[#ddd]" data-testid="statement-open-invoice">
                <td className="py-2 pr-2">
                  <Link href={`/invoices/${i.id}`} className="hover:underline print:no-underline">
                    #{i.number}
                  </Link>
                  {s.locations.length > 1 && <span className="text-[#666]"> · {i.locationCode}</span>}
                </td>
                {anyPo && <td className="hidden py-2 pr-2 sm:table-cell print:table-cell">{i.poNumber ?? ''}</td>}
                <td className="py-2 pr-2">{day(i.issueDate)}</td>
                <td className="py-2 pr-2">
                  {day(i.dueDate)}
                  {i.daysOverdue > 0 && <span className="block text-xs text-red-700">{i.daysOverdue} days late</span>}
                </td>
                <td className="hidden py-2 pr-2 text-right sm:table-cell print:table-cell">{formatCents(i.totalCents)}</td>
                <td className="py-2 text-right">{formatCents(i.balanceCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-[#555]">Nothing owing on {day(s.statementDate)}. Thank you!</p>
      )}

      <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-lg border border-[#ccc] text-center text-sm tabular-nums sm:grid-cols-5 print:grid-cols-5" data-testid="statement-aging">
        {STATEMENT_AGING_BUCKETS.map((b) => (
          <div key={b} className="border-[#ccc] p-2 not-last:border-r not-last:border-b sm:not-last:border-b-0 print:not-last:border-b-0">
            <p className="text-xs text-[#555]">{STATEMENT_AGING_LABELS[b]}</p>
            <p className={s.aging[b] && b !== 'current' ? 'font-semibold text-red-700' : 'font-semibold'}>{formatCents(s.aging[b])}</p>
          </div>
        ))}
      </div>
      {s.unappliedCreditCents > 0 && (
        <p className="mt-3 text-sm">
          Credit on account, not yet used: <span className="font-semibold">{formatCents(s.unappliedCreditCents)}</span>
        </p>
      )}

      <p className="mt-8 break-inside-avoid border-t border-[#ddd] pt-4 text-xs print:mt-5 leading-relaxed text-[#555]">
        Please include the invoice numbers with your payment. If your records differ from this statement, contact us
        {s.issuer.phone ? ` at ${s.issuer.phone}` : ''}.
      </p>
    </article>
  );
}
