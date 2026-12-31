'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { JobEditor, type JobDraft } from '@/components/jobs/job-editor';
import { PageHeader } from '@/components/ui/card';

function NewJob() {
  const router = useRouter();
  const params = useSearchParams();
  // Links from a customer page or an empty calendar slot prefill the form.
  const pick = (key: string, pattern: RegExp) => {
    const v = params.get(key);
    return v && pattern.test(v) ? v : undefined;
  };
  const draft: JobDraft = {
    customerId: params.get('customer') ?? undefined,
    date: pick('date', /^\d{4}-\d{2}-\d{2}$/),
    start: pick('start', /^\d{2}:\d{2}$/),
    end: pick('end', /^\d{2}:\d{2}$/),
    assignedUserId: params.get('tech') ?? undefined,
  };
  return (
    <>
      <Link href="/jobs" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowLeft className="size-4" /> Jobs
      </Link>
      <PageHeader title="New job" description="Pick the customer, add the work from the price list, and book a time if you have one." />
      <JobEditor draft={draft} onSaved={(job) => router.replace(`/jobs/${job.id}`)} onCancel={() => (window.history.length > 1 ? router.back() : router.push('/jobs'))} />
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
