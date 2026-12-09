'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { JobEditor } from '@/components/jobs/job-editor';
import { PageHeader } from '@/components/ui/card';

function NewJob() {
  const router = useRouter();
  const params = useSearchParams();
  const customerId = params.get('customer') ?? undefined;
  return (
    <>
      <Link href="/jobs" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Jobs
      </Link>
      <PageHeader title="New job" description="Pick the customer, add the work from the price list, and book a time if you have one." />
      <JobEditor initialCustomerId={customerId} onSaved={(job) => router.replace(`/jobs/${job.id}`)} onCancel={() => router.back()} />
    </>
  );
}

export default function NewJobPage() {
  return (
    <Suspense>
      <NewJob />
    </Suspense>
  );
}
