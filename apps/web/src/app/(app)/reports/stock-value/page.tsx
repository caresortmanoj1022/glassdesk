'use client';

import { formatCents } from '@glassdesk/shared';
import Link from 'next/link';
import { BackToReports, cell, head, headNum, niceDate, num, Stat } from '@/components/reports/report-bits';
import { useStockValueReport } from '@/components/reports/use-reports';
import { qty } from '@/components/stock/use-stock';
import { Alert, Card, PageHeader } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function StockValueReportPage() {
  const report = useStockValueReport();
  const r = report.data;
  const several = (r?.locations.length ?? 0) > 1;
  const negative = r?.items.filter((i) => i.onHand < 0 || i.valueCents < 0).length ?? 0;

  return (
    <>
      <BackToReports />
      <PageHeader
        title="Stock value"
        description={`Parts on hand${r ? ` on ${niceDate(r.asOf)}` : ''}, at what they cost you on average. Only parts with stock tracking are counted.`}
      />
      {report.isError && <Alert>{errorMessage(report.error)}</Alert>}
      {report.isPending && <p className="text-muted">Loading…</p>}

      {r && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label={several ? 'All locations' : 'Stock value'} value={formatCents(r.valueCents)} testId="stock-value-total" />
            {several &&
              r.locations.map((l) => (
                <Stat key={l.locationId} label={l.name} value={formatCents(l.valueCents)} detail={`${l.partCount} part${l.partCount === 1 ? '' : 's'} in stock`} />
              ))}
          </div>
          {negative > 0 && (
            <p className="mb-4 rounded-lg bg-surface-2 px-4 py-3 text-sm">
              {negative === 1 ? 'One part shows' : `${negative} parts show`} less than zero: more was used than received. A stock count will put it right.
            </p>
          )}

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="stock-value-items">
                <thead>
                  <tr className="border-b border-border">
                    <th className={head}>Part</th>
                    {several && <th className={head}>Location</th>}
                    <th className={headNum}>On hand</th>
                    <th className={headNum}>Average cost</th>
                    <th className={headNum}>Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {r.items.map((i) => {
                    const off = i.onHand < 0 || i.valueCents < 0;
                    return (
                      <tr key={`${i.itemId}-${i.locationId}`}>
                        <td className={cell}>
                          <Link href={`/stock/${i.itemId}`} className="font-medium text-primary hover:underline">
                            {i.code}
                          </Link>
                          <span className="block text-muted">{i.name}</span>
                        </td>
                        {several && <td className={cell}>{i.locationCode}</td>}
                        <td className={cn(num, off && 'text-danger')}>
                          {qty(i.onHand)} {i.unit}
                        </td>
                        <td className={num}>{i.unitCostCents === null ? '—' : formatCents(i.unitCostCents)}</td>
                        <td className={cn(num, 'font-semibold', off && 'text-danger')}>{formatCents(i.valueCents)}</td>
                      </tr>
                    );
                  })}
                  {r.items.length === 0 && (
                    <tr>
                      <td colSpan={several ? 5 : 4} className="px-3 py-10 text-center text-muted">
                        No parts in stock yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}
