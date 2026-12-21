'use client';

import { APP_CONFIG, type StatementDto } from '@glassdesk/shared';
import { useQuery } from '@tanstack/react-query';
import { DateTime } from 'luxon';
import { ArrowLeft, ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { monthLabel, StatementPaper } from '@/components/statements/statement-paper';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';

function Statement() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const params = useSearchParams();
  // Months follow the business's calendar, not the browser's (they differ around midnight on the 1st).
  const now = DateTime.now().setZone(APP_CONFIG.defaultTimezone);
  const thisMonth = now.toFormat('yyyy-MM');
  const asked = params.get('month');
  const month = asked && /^\d{4}-\d{2}$/.test(asked) && asked <= thisMonth ? asked : thisMonth;
  const statement = useQuery({
    queryKey: ['customers', 'statement', id, month],
    queryFn: () => api.get<StatementDto>(`/customers/${id}/statement?month=${month}`),
  });

  const go = (m: string) => router.replace(`/customers/${id}/statement?month=${m}`);
  const shift = (n: number) => DateTime.fromISO(`${month}-01`).plus({ months: n }).toFormat('yyyy-MM');
  const months = Array.from({ length: 24 }, (_, n) => now.minus({ months: n }).toFormat('yyyy-MM'));

  return (
    <>
      <div className="print:hidden">
        <Link href={`/customers/${id}`} className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
          <ArrowLeft className="size-4" /> {statement.data?.customer.name ?? 'Customer'}
        </Link>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h1 className="mr-2 text-2xl font-semibold">Statement</h1>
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
          <Button variant="secondary" className="sm:ml-auto" onClick={() => window.print()} disabled={!statement.data}>
            <Printer /> Print or save PDF
          </Button>
        </div>
        {month === thisMonth && <p className="mb-4 text-sm text-muted">This month is not over yet, so the statement runs to today.</p>}
      </div>
      {statement.isPending && <p className="text-muted">Loading…</p>}
      {statement.isError && <Alert>{errorMessage(statement.error)}</Alert>}
      {statement.data && <StatementPaper s={statement.data} />}
    </>
  );
}

export default function StatementPage() {
  return (
    <Suspense>
      <Statement />
    </Suspense>
  );
}
