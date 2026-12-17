'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { useMe } from '@/lib/queries';

const EXPORTS = [
  { kind: 'customers', title: 'Customers', detail: 'Every customer, with contact details, GST number and payment terms.', dated: false },
  { kind: 'jobs', title: 'Jobs', detail: 'Job number, status, customer, vehicle, PO number and totals. Filtered by the day the job was created.', dated: true },
  { kind: 'payments', title: 'Payments', detail: 'Amount, method, reference and the invoices each payment paid. Filtered by the day it was received.', dated: true },
] as const;

/** Download links for the CSV exports. A plain link is enough: GETs need no extra header. */
export function ExportsCard() {
  const me = useMe().data;
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const backwards = !!from && !!to && from > to;
  const where = me?.activeLocationId ? (me.locations.find((l) => l.id === me.activeLocationId)?.name ?? 'this location') : 'all locations';

  const href = (kind: string, dated: boolean) => {
    const q = new URLSearchParams();
    if (dated && from) q.set('from', from);
    if (dated && to) q.set('to', to);
    const s = q.toString();
    return `/api/exports/${kind}.csv${s ? `?${s}` : ''}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Download as a spreadsheet</CardTitle>
        <p className="text-sm text-muted">
          CSV files open in Excel, Numbers or Google Sheets. Jobs and payments are for {where}; change it in the location menu at the top.
        </p>
      </CardHeader>
      <CardBody className="grid gap-4 border-b border-border sm:grid-cols-2">
        <Field label="From" htmlFor="export-from" hint="Leave both empty for everything.">
          <Input id="export-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To" htmlFor="export-to" error={backwards ? 'The end date is before the start date.' : undefined}>
          <Input id="export-to" type="date" value={to} min={from || undefined} aria-invalid={backwards} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </CardBody>
      <div className="divide-y divide-border">
        {EXPORTS.map((x) => (
          <div key={x.kind} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{x.title}</p>
              <p className="text-sm text-muted">{x.detail}</p>
            </div>
            {x.dated && backwards ? (
              <Button variant="secondary" disabled>
                <Download /> Download {x.title.toLowerCase()}
              </Button>
            ) : (
              <Button variant="secondary" asChild>
                <a href={href(x.kind, x.dated)} download>
                  <Download /> Download {x.title.toLowerCase()}
                </a>
              </Button>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
