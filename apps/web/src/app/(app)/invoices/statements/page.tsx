'use client';

import { APP_CONFIG, formatCents, type StatementDto, type StatementRunDto } from '@glassdesk/shared';
import { useQuery } from '@tanstack/react-query';
import { DateTime } from 'luxon';
import { ArrowLeft, ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { invoiceKeys } from '@/components/invoices/use-invoices';
import { balance, monthLabel, StatementPaper } from '@/components/statements/statement-paper';
import { Button } from '@/components/ui/button';
import { Alert, Card } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { DATE } from '@/lib/dates';

const day = (iso: string) => DateTime.fromISO(iso).toFormat(DATE);
const overdue = (s: StatementDto) => s.openInvoices.filter((i) => i.daysOverdue > 0).reduce((sum, i) => sum + i.balanceCents, 0);

function Statements() {
  const router = useRouter();
  const params = useSearchParams();
  // Months follow the business's calendar, not the browser's.
  const now = DateTime.now().setZone(APP_CONFIG.defaultTimezone);
  const thisMonth = now.toFormat('yyyy-MM');
  const asked = params.get('month');
  const month = asked && /^\d{4}-\d{2}$/.test(asked) && asked <= thisMonth ? asked : thisMonth;
  // Under the invoices key, so recording or voiding a payment or invoice refreshes it.
  const run = useQuery({
    queryKey: [...invoiceKeys.all, 'statements', month],
    queryFn: () => api.get<StatementRunDto>(`/statements?month=${month}`),
  });

  const go = (m: string) => router.replace(`/invoices/statements?month=${m}`);
  const shift = (n: number) => DateTime.fromISO(`${month}-01`).plus({ months: n }).toFormat('yyyy-MM');
  const months = Array.from({ length: 24 }, (_, n) => now.minus({ months: n }).toFormat('yyyy-MM'));
  const list = run.data?.statements ?? [];
  const owing = list.reduce((sum, s) => sum + Math.max(0, s.closingBalanceCents), 0);

  return (
    <>
      <div className="print:hidden">
        <Link href="/invoices" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
          <ArrowLeft className="size-4" /> Invoices
        </Link>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h1 className="mr-2 text-2xl font-semibold">Monthly statements</h1>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => go(shift(-1))}>
              <ChevronLeft />
            </Button>
            <Select aria-label="Month" value={month} onChange={(e) => go(e.target.value)} className="w-44">
              {(months.includes(month) ? months : [month, ...months]).map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </Select>
            <Button variant="ghost" size="icon" aria-label="Next month" disabled={month >= thisMonth} onClick={() => go(shift(1))}>
              <ChevronRight />
            </Button>
          </div>
          <Button className="sm:ml-auto" onClick={() => window.print()} disabled={list.length === 0}>
            <Printer /> Print all{list.length ? ` (${list.length})` : ''}
          </Button>
        </div>
        <p className="mb-4 text-sm text-muted">
          Business accounts that owe money or are in credit
          {run.data ? ` on ${day(run.data.statementDate)}` : ''}. Print all prints one statement per page.
          {month === thisMonth && ' This month is not over yet, so the statements run to today.'}
        </p>

        {run.isPending && <p className="text-muted">Loading…</p>}
        {run.isError && <Alert>{errorMessage(run.error)}</Alert>}
        {run.isSuccess && list.length === 0 && (
          <Card className="py-12 text-center text-muted">No business account has a balance for {monthLabel(month)}.</Card>
        )}
        {list.length > 0 && (
          <Card className="overflow-hidden p-0">
            <ul className="divide-y divide-border">
              {list.map((s) => {
                const late = overdue(s);
                return (
                  <li key={s.customer.id}>
                    <Link
                      href={`/customers/${s.customer.id}/statement?month=${month}`}
                      data-testid="statement-account"
                      className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-2 sm:px-5"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{s.customer.name}</span>
                        <span className="block truncate text-sm text-muted">{s.customer.email ?? 'No email on file'}</span>
                      </span>
                      <span className="text-right tabular-nums">
                        <span className="block font-semibold">{balance(s.closingBalanceCents)}</span>
                        {late > 0 && <span className="block text-sm text-danger">{formatCents(late)} overdue</span>}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="flex justify-between border-t border-border px-4 py-3 text-sm sm:px-5">
              <span className="text-muted">
                {list.length} {list.length === 1 ? 'account' : 'accounts'}
              </span>
              <span>
                Owing in total: <span className="font-semibold tabular-nums">{formatCents(owing)}</span>
              </span>
            </p>
          </Card>
        )}
      </div>

      {/* Only printed: every statement, one per page. */}
      <div className="hidden print:block">
        {list.map((s, i) => (
          <StatementPaper key={s.customer.id} s={s} className={i < list.length - 1 ? 'break-after-page' : undefined} />
        ))}
      </div>
    </>
  );
}

export default function StatementsPage() {
  return (
    <Suspense>
      <Statements />
    </Suspense>
  );
}
