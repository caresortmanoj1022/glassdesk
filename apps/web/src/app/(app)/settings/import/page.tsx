'use client';

import { formatCents, JOB_STATUS_LABELS, type ImportFormat, type JobStatus, type LegacyImportResultDto } from '@glassdesk/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, FileCheck2, Upload } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, Card, CardBody, CardHeader, CardTitle, PageHeader } from '@/components/ui/card';
import { Field, Select } from '@/components/ui/input';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';

type FileKey = 'customers' | 'jobs' | 'lines';

const FORMATS: { value: ImportFormat; label: string; description: string }[] = [
  { value: 'URABLE', label: 'Urable export', description: 'The Customers and Jobs files exactly as Urable exports them.' },
  { value: 'TEMPLATE', label: 'Our spreadsheet template', description: 'Three files laid out like the blank templates below.' },
];

/** Blank templates: the columns the import reads (docs/legacy-import.md). */
const TEMPLATES: Record<FileKey, { file: string; headers: string[] }> = {
  customers: {
    file: 'customers.csv',
    headers: ['Ref', 'Type', 'Company', 'First name', 'Last name', 'Email', 'Phone', 'Other phone', 'Address', 'Address line 2', 'City', 'Province', 'Postal code', 'GST number', 'Payment terms (days)', 'PO required', 'Tax exempt', 'Notes'],
  },
  jobs: {
    file: 'jobs.csv',
    headers: ['Job #', 'Shop', 'Customer ref', 'Status', 'Created', 'Booked start', 'Booked end', 'Completed', 'Year', 'Make', 'Model', 'Trim', 'VIN', 'Plate', 'Colour', 'PO number', 'Customer GST number', 'Notes', 'Invoice #', 'Invoice date', 'Amount paid', 'Paid date', 'Total'],
  },
  lines: { file: 'job-lines.csv', headers: ['Job #', 'Description', 'Type', 'Code', 'Quantity', 'Unit price', 'Taxable', 'GST %'] },
};

function downloadTemplate(key: FileKey) {
  const t = TEMPLATES[key];
  const url = URL.createObjectURL(new Blob([`\uFEFF${t.headers.join(',')}\r\n`], { type: 'text/csv' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: t.file });
  a.click();
  URL.revokeObjectURL(url);
}

export default function ImportPage() {
  const me = useMe().data;
  const queryClient = useQueryClient();
  const [format, setFormat] = useState<ImportFormat>('URABLE');
  const [locationId, setLocationId] = useState('');
  const [files, setFiles] = useState<Partial<Record<FileKey, File>>>({});
  const [result, setResult] = useState<LegacyImportResultDto | null>(null);
  const shops = me?.locations ?? [];
  const shop = locationId || (shops.length === 1 ? shops[0]!.id : '');

  const run = useMutation({
    mutationFn: (commit: boolean) => {
      const form = new FormData();
      form.append('format', format);
      if (format === 'URABLE') form.append('locationId', shop);
      form.append('commit', String(commit));
      for (const [key, file] of Object.entries(files)) if (file && (key !== 'lines' || format === 'TEMPLATE')) form.append(key, file);
      return api.upload<LegacyImportResultDto>('/imports/legacy', form);
    },
    onSuccess: (r) => {
      setResult(r);
      if (r.committed) void queryClient.invalidateQueries();
    },
  });

  if (!me) return null;
  if (!me.permissions.includes('data.import')) return <Alert>Only the owner can import records.</Alert>;
  const ready = !!files.customers && !!files.jobs && (format === 'TEMPLATE' || !!shop);

  /** Any change to what's chosen means the files must be checked again. */
  const change = (fn: () => void) => {
    fn();
    setResult(null);
    run.reset();
  };
  const picker = (key: FileKey, label: string, hint: string) => (
    <Field label={label} htmlFor={`file-${key}`}>
      <input
        id={`file-${key}`}
        type="file"
        accept=".csv,text/csv"
        onChange={(e) => change(() => setFiles((f) => ({ ...f, [key]: e.target.files?.[0] })))}
        className="block min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-sm"
      />
      <span className="mt-1 block text-sm text-muted">{hint}</span>
    </Field>
  );

  const done = result?.committed;
  const checkedOk = result && !result.committed && !result.errors.length;

  return (
    <>
      <Link href="/settings" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Settings
      </Link>
      <PageHeader
        title="Import old records"
        description="Bring in customers, vehicles, past jobs and the invoices still owing from your old system. Check the files first: nothing is saved until you press Import."
      />

      <div className="flex max-w-3xl flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>1. Where the files come from</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-3">
            <div role="radiogroup" aria-label="Where the files come from" className="grid gap-2 sm:grid-cols-2">
              {FORMATS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  role="radio"
                  aria-checked={format === f.value}
                  disabled={done}
                  onClick={() => change(() => setFormat(f.value))}
                  className={cn('min-h-11 rounded-lg border px-4 py-3 text-left', format === f.value ? 'border-primary bg-primary-soft' : 'border-border bg-surface')}
                >
                  <span className="block font-medium">{f.label}</span>
                  <span className="block text-sm text-muted">{f.description}</span>
                </button>
              ))}
            </div>
            {format === 'TEMPLATE' && (
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TEMPLATES) as FileKey[]).map((k) => (
                  <Button key={k} type="button" variant="secondary" size="sm" onClick={() => downloadTemplate(k)}>
                    <Download /> Blank {TEMPLATES[k].file}
                  </Button>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. The files</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            {format === 'URABLE' && (
              <Field label="Put every job in" htmlFor="import-shop">
                <Select id="import-shop" value={shop} disabled={done} onChange={(e) => change(() => setLocationId(e.target.value))}>
                  {shops.length > 1 && <option value="">Choose a shop</option>}
                  {shops.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </Select>
                <span className="mt-1 block text-sm text-muted">Urable doesn&apos;t record a shop. A job can be moved to another shop afterwards, from the job screen.</span>
              </Field>
            )}
            {picker('customers', 'Customers file', format === 'URABLE' ? 'Urable: Customers → Export.' : 'customers.csv')}
            {picker('jobs', 'Jobs file', format === 'URABLE' ? 'Urable: Jobs → Export.' : 'jobs.csv')}
            {format === 'TEMPLATE' && picker('lines', 'Job lines file (optional)', 'job-lines.csv. Without it, jobs come over with a $0.00 total.')}
          </CardBody>
        </Card>

        {run.isError && <Alert>{errorMessage(run.error)}</Alert>}

        {!done && (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant={checkedOk ? 'secondary' : 'primary'} disabled={!ready || run.isPending} onClick={() => run.mutate(false)}>
              <FileCheck2 /> {run.isPending && !checkedOk ? 'Checking…' : 'Check files'}
            </Button>
            {checkedOk && (
              <Button
                type="button"
                disabled={run.isPending}
                onClick={() =>
                  confirm(`Import ${result.counts.customers} customers and ${result.counts.jobs} jobs? This is done once and can't be undone from here.`) && run.mutate(true)
                }
              >
                <Upload /> {run.isPending ? 'Importing…' : 'Import'}
              </Button>
            )}
          </div>
        )}

        {result && <ImportResult result={result} />}
      </div>
    </>
  );
}

function ImportResult({ result: r }: { result: LegacyImportResultDto }) {
  const [allWarnings, setAllWarnings] = useState(false);
  const c = r.counts;
  const statuses = (Object.entries(c.jobsByStatus) as [JobStatus, number][]).map(([s, n]) => `${n} ${JOB_STATUS_LABELS[s].toLowerCase()}`).join(', ');
  const warnings = allWarnings ? r.warnings : r.warnings.slice(0, 20);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{r.committed ? 'Imported' : r.errors.length ? 'The files need fixing' : 'Ready to import'}</CardTitle>
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        {r.committed && <Alert tone="success">Everything is saved. The old records are now in Customers, Jobs and Invoices.</Alert>}
        {r.errors.length > 0 ? (
          <div>
            <p className="mb-2 text-sm">
              {r.errors.length} problem{r.errors.length === 1 ? '' : 's'} stopped the import. Nothing was saved. Fix the files and check them again.
            </p>
            <ul className="flex max-h-96 list-disc flex-col gap-1 overflow-y-auto pl-5 text-sm text-danger">
              {r.errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        ) : (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted">Customers</dt>
            <dd>
              {c.customers}
              {r.mergedCustomers > 0 && ` (${r.mergedCustomers} with the same name merged)`}
            </dd>
            <dt className="text-muted">Vehicles</dt>
            <dd>{c.vehicles}</dd>
            <dt className="text-muted">Jobs</dt>
            <dd>
              {c.jobs}
              {statuses && ` (${statuses})`}
            </dd>
            <dt className="text-muted">Still owing</dt>
            <dd>
              {formatCents(r.owingCents)} on {c.invoices} invoice{c.invoices === 1 ? '' : 's'}
              {c.payments > 0 && `, ${c.payments} already part-paid`}
            </dd>
            {r.cardsRemoved > 0 && (
              <>
                <dt className="text-muted">Card numbers</dt>
                <dd>{r.cardsRemoved} found in notes and removed</dd>
              </>
            )}
          </dl>
        )}
        {r.warnings.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">
              {r.warnings.length} note{r.warnings.length === 1 ? '' : 's'} on what was fixed or left out
            </p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
            {r.warnings.length > warnings.length && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setAllWarnings(true)}>
                Show all {r.warnings.length}
              </Button>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
