'use client';

import type { JobDto } from '@glassdesk/shared';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { OrderForm } from '@/components/purchasing/order-form';
import { Alert, PageHeader } from '@/components/ui/card';
import { api, errorMessage } from '@/lib/api';

function NewOrder() {
  const jobId = useSearchParams().get('jobId');
  const job = useQuery({ queryKey: ['jobs', 'detail', jobId], queryFn: () => api.get<JobDto>(`/jobs/${jobId}`), enabled: !!jobId });
  if (jobId && job.isPending) return <p className="text-muted">Loading…</p>;
  if (jobId && job.isError) return <Alert>{errorMessage(job.error)}</Alert>;
  const forJob = job.data ? { id: job.data.id, number: job.data.number } : undefined;
  return (
    <>
      <Link href={forJob ? `/jobs/${forJob.id}` : '/ordering'} className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> {forJob ? `Job #${forJob.number}` : 'Ordering'}
      </Link>
      <PageHeader
        title={forJob ? `Order parts for job #${forJob.number}` : 'New order'}
        description="Save it as a draft to finish later, or place it once you have sent it to the supplier. Costs are before GST."
      />
      <OrderForm forJob={forJob} />
    </>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <NewOrder />
    </Suspense>
  );
}
