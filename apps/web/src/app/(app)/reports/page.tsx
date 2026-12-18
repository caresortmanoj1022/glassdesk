import { ChevronRight, CircleDollarSign, Clock, Package } from 'lucide-react';
import Link from 'next/link';
import { ExportsCard } from '@/components/reports/exports-card';
import { Card, PageHeader } from '@/components/ui/card';

export const metadata = { title: 'Reports' };

const REPORTS = [
  { href: '/reports/sales', title: 'Sales', detail: 'What you invoiced, with GST, by location and by day or month.', icon: CircleDollarSign },
  { href: '/reports/unpaid', title: 'Unpaid invoices', detail: 'Who owes you money today, and how late it is.', icon: Clock },
  { href: '/reports/stock-value', title: 'Stock value', detail: 'Parts on the shelf and what they cost you, by location.', icon: Package },
];

export default function Page() {
  return (
    <>
      <PageHeader title="Reports" description="Reports follow the location menu at the top. Choose “All locations” to see every shop together." />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.href} className="hover:bg-surface-2">
            <Link href={r.href} className="flex min-h-24 items-center gap-4 px-5 py-4">
              <r.icon className="size-8 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{r.title}</span>
                <span className="block text-sm text-muted">{r.detail}</span>
              </span>
              <ChevronRight className="size-4 text-muted" />
            </Link>
          </Card>
        ))}
      </div>
      <ExportsCard />
    </>
  );
}
