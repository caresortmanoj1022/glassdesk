import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { DateTime } from 'luxon';
import { cn } from '@/lib/utils';
import { DATE } from '@/lib/dates';

export function BackToReports() {
  return (
    <Link href="/reports" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
      <ArrowLeft className="size-4" /> Reports
    </Link>
  );
}

/** A headline figure. */
export function Stat({ label, value, detail, tone, testId }: { label: string; value: string; detail?: string; tone?: 'danger'; testId?: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface px-4 py-3" data-testid={testId}>
      <p className="text-sm text-muted">{label}</p>
      <p className={cn('mt-1 text-xl font-semibold tabular-nums', tone === 'danger' && 'text-danger')}>{value}</p>
      {detail && <p className="mt-0.5 text-xs text-muted">{detail}</p>}
    </div>
  );
}

/** "17 Dec 2026" from YYYY-MM-DD. */
export const niceDate = (iso: string) => DateTime.fromISO(iso).toFormat(DATE);

/** Table cell classes: numbers right-aligned with even digits. */
export const num = 'px-3 py-2.5 text-right tabular-nums whitespace-nowrap';
export const cell = 'px-3 py-2.5';
export const head = 'px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted';
export const headNum = cn(head, 'text-right');
