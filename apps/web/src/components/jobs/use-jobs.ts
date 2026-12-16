'use client';

import type { JobDto, JobStatus, JobSummaryDto, Paginated } from '@glassdesk/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface JobFilter {
  q: string;
  status: JobStatus[];
  includeDeleted: boolean;
}

export const jobKeys = {
  all: ['jobs'] as const,
  list: (f: JobFilter) => ['jobs', 'list', f] as const,
  detail: (id: string) => ['jobs', 'detail', id] as const,
};

export function useJobs(filter: JobFilter) {
  return useInfiniteQuery({
    queryKey: jobKeys.list(filter),
    initialPageParam: '0',
    queryFn: ({ pageParam }) => {
      const p = new URLSearchParams({ cursor: pageParam });
      if (filter.q) p.set('q', filter.q);
      if (filter.status.length) p.set('status', filter.status.join(','));
      if (filter.includeDeleted) p.set('includeDeleted', 'true');
      return api.get<Paginated<JobSummaryDto>>(`/jobs?${p.toString()}`);
    },
    getNextPageParam: (last) => last.nextCursor,
    placeholderData: (prev) => prev,
  });
}

export function useJob(id: string) {
  return useQuery({ queryKey: jobKeys.detail(id), queryFn: () => api.get<JobDto>(`/jobs/${id}`) });
}

/** A job change also changes the calendar and the customer's history. */
export function useJobMutation<TVars, TResult = unknown>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: jobKeys.all }),
        qc.invalidateQueries({ queryKey: ['calendar'] }),
        qc.invalidateQueries({ queryKey: ['customers'] }),
        // Completing or reopening a job moves its parts in and out of stock.
        qc.invalidateQueries({ queryKey: ['stock'] }),
      ]);
    },
  });
}
