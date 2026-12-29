'use client';

import { APP_CONFIG, formatCents, salesReportQuerySchema, type SalesFigures } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BackToReports, cell, head, headNum, niceDate, num, Stat } from '@/components/reports/report-bits';
import { useSalesReport } from '@/components/reports/use-reports';
import { Button } from '@/components/ui/button';
import { Alert, Card, CardHeader, CardTitle, PageHeader } from '@/components/ui/card';
import { Field } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { DateField } from '@/components/ui/date-field';
import { WEEKDAY_DATE } from '@/lib/dates';

const today = () => DateTime.now().setZone(APP_CONFIG.defaultTimezone);
const iso = (d: DateTime) => d.toISODate()!;

const PRESETS = [
  { label: 'This month', range: () => [iso(today().startOf('month')), iso(today().endOf('month'))] },
  { label: 'Last month', range: () => [iso(today().minus({ months: 1 }).startOf('month')), iso(today().minus({ months: 1 }).endOf('month'))] },
  { label: 'This year', range: () => [iso(today().startOf('year')), iso(today().endOf('year'))] },
  { label: 'Last year', range: () => [iso(today().minus({ years: 1 }).startOf('year')), iso(today().minus({ years: 1 }).endOf('year'))] },
] as const;

function FigureCells({ f }: { f: SalesFigures }) {
  return (
    <>
      <td className={num}>{f.invoiceCount}</td>
      <td className={num}>{formatCents(f.subtotalCents)}</td>
      <td className={num}>{formatCents(f.taxCents)}</td>
      <td className={num}>{formatCents(f.totalCents)}</td>
    </>
  );
}

function FigureHeads({ first }: { first: string }) {
  return (
    <tr className="border-b border-border">
      <th className={head}>{first}</th>
      <th className={headNum}>Invoices</th>
      <th className={headNum}>Before GST</th>
      <th className={headNum}>GST</th>
      <th className={headNum}>Total</th>
    </tr>
  );
}

export default function SalesReportPage() {
  const [[from, to], setRange] = useState<[string, string]>(() => PRESETS[0].range() as [string, string]);
  const check = useMemo(() => salesReportQuerySchema.safeParse({ from, to }), [from, to]);
  const problem = check.success ? undefined : check.error.issues[0]?.message;
  const report = useSalesReport(from, to, check.success);
  const r = report.data;
  const preset = PRESETS.find((p) => {
    const [a, b] = p.range();
    return a === from && b === to;
  });
  const periods = r ? (r.groupBy === 'day' ? r.byPeriod.filter((p) => p.invoiceCount > 0) : r.byPeriod) : [];

  return (
    <>
      <BackToReports />
      <PageHeader title="Sales" description="Invoices by the date they were issued. Void invoices are left out." />

      <Card className="mb-6 px-5 py-4">
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Pick a period">
          {PRESETS.map((p) => (
            <Button key={p.label} variant={preset === p ? 'primary' : 'secondary'} aria-pressed={preset === p} onClick={() => setRange(p.range() as [string, string])}>
              {p.label}
            </Button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From" htmlFor="sales-from">
            <DateField id="sales-from" value={from} onChange={(v) => v && setRange([v, to])} />
          </Field>
          <Field label="To" htmlFor="sales-to" error={problem}>
            <DateField id="sales-to" value={to} aria-invalid={!!problem} onChange={(v) => v && setRange([from, v])} />
          </Field>
        </div>
      </Card>

      {report.isError && <Alert>{errorMessage(report.error)}</Alert>}
      {report.isPending && check.success && <p className="text-muted">Loading…</p>}

      {r && check.success && (
        <>
          <div className="mb-2 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Sales before GST" value={formatCents(r.totals.subtotalCents)} detail={`${r.totals.invoiceCount} invoice${r.totals.invoiceCount === 1 ? '' : 's'}`} testId="sales-subtotal" />
            <Stat label="GST" value={formatCents(r.totals.taxCents)} detail="Charged on these invoices" testId="sales-gst" />
            <Stat label="Total with GST" value={formatCents(r.totals.totalCents)} testId="sales-total" />
            <Stat label="Payments received" value={formatCents(r.paymentsReceivedCents)} detail="Money in on these days" testId="sales-payments" />
          </div>
          <p className="mb-6 text-sm text-muted" data-testid="sales-split">
            {niceDate(r.from)} to {niceDate(r.to)} · Services {formatCents(r.totals.servicesCents)} · Parts {formatCents(r.totals.partsCents)} (before GST)
          </p>

          {r.byLocation.length > 1 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>By location</CardTitle>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" data-testid="sales-by-location">
                  <thead>
                    <FigureHeads first="Location" />
                  </thead>
                  <tbody className="divide-y divide-border">
                    {r.byLocation.map((l) => (
                      <tr key={l.locationId}>
                        <td className={cell}>{l.name}</td>
                        <FigureCells f={l} />
                      </tr>
                    ))}
                    <tr className="font-semibold">
                      <td className={cell}>All locations</td>
                      <FigureCells f={r.totals} />
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{r.groupBy === 'day' ? 'By day' : 'By month'}</CardTitle>
              {r.groupBy === 'day' && <p className="text-sm text-muted">Days with no invoices are not shown.</p>}
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="sales-by-period">
                <thead>
                  <FigureHeads first={r.groupBy === 'day' ? 'Day' : 'Month'} />
                </thead>
                <tbody className="divide-y divide-border">
                  {periods.map((p) => (
                    <tr key={p.period}>
                      <td className={cell}>
                        {r.groupBy === 'day' ? DateTime.fromISO(p.period).toFormat(WEEKDAY_DATE) : DateTime.fromISO(`${p.period}-01`).toFormat('LLLL yyyy')}
                      </td>
                      <FigureCells f={p} />
                    </tr>
                  ))}
                  {periods.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-8 text-center text-muted">
                        No invoices in these dates.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {r.topCustomers.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Top customers</CardTitle>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" data-testid="sales-top-customers">
                  <thead>
                    <FigureHeads first="Customer" />
                  </thead>
                  <tbody className="divide-y divide-border">
                    {r.topCustomers.map((c) => (
                      <tr key={c.customerId}>
                        <td className={cell}>
                          <Link href={`/customers/${c.customerId}`} className="font-medium text-primary hover:underline">
                            {c.name}
                          </Link>
                        </td>
                        <FigureCells f={c} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </>
  );
}
