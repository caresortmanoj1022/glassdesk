'use client';

import { formatCents, STATEMENT_AGING_BUCKETS, STATEMENT_AGING_LABELS } from '@glassdesk/shared';
import { ChevronRight, FileText } from 'lucide-react';
import Link from 'next/link';
import { BackToReports, cell, head, headNum, niceDate, num, Stat } from '@/components/reports/report-bits';
import { useUnpaidReport } from '@/components/reports/use-reports';
import { Alert, Card, PageHeader } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

const late = (days: number) => (days === 0 ? 'Not due yet' : `${days} day${days === 1 ? '' : 's'} late`);

export default function UnpaidReportPage() {
  const report = useUnpaidReport();
  const r = report.data;

  return (
    <>
      <BackToReports />
      <PageHeader
        title="Unpaid invoices"
        description={`What customers owe${r ? ` on ${niceDate(r.asOf)}` : ' today'}, grouped by how many days past the due date.`}
      />
      {report.isError && <Alert>{errorMessage(report.error)}</Alert>}
      {report.isPending && <p className="text-muted">Loading…</p>}

      {r && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" data-testid="unpaid-aging">
            <Stat label="Total owing" value={formatCents(r.balanceCents)} detail={`${r.invoiceCount} invoice${r.invoiceCount === 1 ? '' : 's'}`} testId="unpaid-total" />
            {STATEMENT_AGING_BUCKETS.map((b) => (
              <Stat key={b} label={STATEMENT_AGING_LABELS[b]} value={formatCents(r.aging[b])} tone={b !== 'current' && r.aging[b] > 0 ? 'danger' : undefined} />
            ))}
          </div>

          <Card className="divide-y divide-border">
            {r.customers.map((c) => (
              <details key={c.customerId} className="group" data-testid="unpaid-customer">
                <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5">
                  <ChevronRight className="size-4 shrink-0 text-muted transition-transform group-open:rotate-90" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{c.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {[`${c.invoices.length} invoice${c.invoices.length === 1 ? '' : 's'}`, c.oldestDaysOverdue > 0 ? `oldest ${late(c.oldestDaysOverdue)}` : 'none late yet', c.phone].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className={cn('text-right font-semibold tabular-nums', c.oldestDaysOverdue > 30 && 'text-danger')}>{formatCents(c.balanceCents)}</span>
                </summary>
                <div className="border-t border-border bg-surface-2/40 pb-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className={head}>Invoice</th>
                          <th className={head}>PO</th>
                          <th className={head}>Issued</th>
                          <th className={head}>Due</th>
                          <th className={head}>Status</th>
                          <th className={headNum}>Total</th>
                          <th className={headNum}>Owing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {c.invoices.map((i) => (
                          <tr key={i.id}>
                            <td className={cell}>
                              <Link href={`/invoices/${i.id}`} className="font-medium text-primary hover:underline">
                                #{i.number}
                              </Link>{' '}
                              <span className="text-muted">{i.locationCode}</span>
                            </td>
                            <td className={cell}>{i.poNumber ?? '—'}</td>
                            <td className={cn(cell, 'whitespace-nowrap')}>{niceDate(i.issueDate)}</td>
                            <td className={cn(cell, 'whitespace-nowrap')}>{niceDate(i.dueDate)}</td>
                            <td className={cn(cell, 'whitespace-nowrap', i.daysOverdue > 0 && 'text-danger')}>{late(i.daysOverdue)}</td>
                            <td className={num}>{formatCents(i.totalCents)}</td>
                            <td className={cn(num, 'font-semibold')}>{formatCents(i.balanceCents)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Link href={`/customers/${c.customerId}/statement`} className="mx-4 mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary sm:mx-5">
                    <FileText className="size-4" /> Statement for {c.name}
                  </Link>
                </div>
              </details>
            ))}
            {r.customers.length === 0 && <p className="px-5 py-10 text-center text-muted">Nobody owes you anything right now.</p>}
          </Card>
        </>
      )}
    </>
  );
}
