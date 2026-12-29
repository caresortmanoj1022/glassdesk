'use client';

import type { CustomerType } from '@glassdesk/shared';
import { Building2, CarFront, ChevronRight, Plus, Search, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CustomerForm } from '@/components/customers/customer-form';
import { useCustomers } from '@/components/customers/use-customers';
import { Button } from '@/components/ui/button';
import { Alert, Badge, Card, PageHeader } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Checkbox, Input } from '@/components/ui/input';
import { errorMessage } from '@/lib/api';
import { useCan, useUrlSearchText } from '@/lib/queries';
import { cn } from '@/lib/utils';

const TYPES: { value: CustomerType | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'RETAIL', label: 'Retail' },
  { value: 'BUSINESS', label: 'Business' },
];

export default function CustomersPage() {
  const router = useRouter();
  const canWrite = useCan('customers.write');
  const [text, setText] = useUrlSearchText();
  const [q, setQ] = useState('');
  const [type, setType] = useState<CustomerType | ''>('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [adding, setAdding] = useState(false);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250);
    return () => clearTimeout(t);
  }, [text]);

  const customers = useCustomers({ q, type, includeDeleted });
  const rows = customers.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <>
      <PageHeader
        title="Customers"
        description="Shared by all locations. Search by name, phone, email, VIN or plate."
        actions={
          canWrite && (
            <Button onClick={() => setAdding(true)}>
              <Plus /> Add customer
            </Button>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            aria-label="Search customers"
            placeholder="Name, phone, VIN or plate"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="pl-9"
          />
        </div>
        <div role="group" aria-label="Customer type" className="flex gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={type === t.value}
              onClick={() => setType(t.value)}
              className={cn(
                'h-11 rounded-full border px-4 text-sm font-medium',
                type === t.value ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-muted',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {canWrite && (
          <Checkbox label="Show deleted" checked={includeDeleted} onChange={(e) => setIncludeDeleted(e.target.checked)} />
        )}
      </div>

      {customers.isError && <Alert>{errorMessage(customers.error)}</Alert>}
      <Card className="divide-y divide-border">
        {rows.map((c) => (
          <Link
            key={c.id}
            href={`/customers/${c.id}`}
            data-testid="customer-row"
            className="flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-surface-2 sm:px-5"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted">
              {c.type === 'BUSINESS' ? <Building2 className="size-5" /> : <User className="size-5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="truncate font-medium">{c.displayName}</span>
                {c.type === 'BUSINESS' && <Badge tone="primary">Business</Badge>}
                {c.deletedAt && <Badge tone="danger">Deleted</Badge>}
              </span>
              <span className="block truncate text-sm text-muted">
                {[c.phone, c.email, c.city].filter(Boolean).join(' · ') || 'No contact details'}
              </span>
            </span>
            <span className="hidden items-center gap-1 text-sm text-muted sm:flex">
              <CarFront className="size-4" /> {c.vehicleCount}
            </span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
        {customers.isPending && <p className="px-5 py-4 text-muted">Loading…</p>}
        {customers.isSuccess && rows.length === 0 && (
          <p className="px-5 py-10 text-center text-muted">{q ? `No customers match “${q}”.` : 'No customers yet.'}</p>
        )}
      </Card>
      {customers.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => customers.fetchNextPage()} disabled={customers.isFetchingNextPage}>
            {customers.isFetchingNextPage ? 'Loading…' : 'Show more'}
          </Button>
        </div>
      )}

      <Dialog open={adding} onOpenChange={setAdding}>
        {adding && (
          <DialogContent title="Add customer" className="sm:max-w-2xl">
            <CustomerForm onDone={(c) => router.push(`/customers/${c.id}`)} />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
