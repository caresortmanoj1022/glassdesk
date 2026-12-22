'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { OrderForm } from '@/components/purchasing/order-form';
import { usePurchaseOrder } from '@/components/purchasing/use-purchasing';
import { Alert, PageHeader } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';

export default function EditOrderPage() {
  const { id } = useParams<{ id: string }>();
  const order = usePurchaseOrder(id);
  if (order.isPending) return <p className="text-muted">Loading…</p>;
  if (order.isError) return <Alert>{errorMessage(order.error)}</Alert>;
  const o = order.data;
  return (
    <>
      <Link href={`/ordering/${o.id}`} className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Order #{o.number}
      </Link>
      <PageHeader title={`Edit draft order #${o.number}`} />
      {o.status === 'DRAFT' ? <OrderForm order={o} /> : <Alert>Only draft orders can be changed. This order has been placed.</Alert>}
    </>
  );
}
