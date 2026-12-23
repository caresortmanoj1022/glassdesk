'use client';

import type { AuditLogDto, AuditPersonDto, DeletedRecordDto, Paginated } from '@glassdesk/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface ActivityFilter {
  userId: string;
  entityType: string;
  entityId: string;
  action: string;
  /** YYYY-MM-DD, inclusive. */
  from: string;
  to: string;
}

export const EMPTY_FILTER: ActivityFilter = { userId: '', entityType: '', entityId: '', action: '', from: '', to: '' };

/** Query string for the list and the CSV export: only the filters that are set. */
export function activityParams(f: ActivityFilter): URLSearchParams {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) p.set(k, v);
  return p;
}

export const activityKeys = {
  all: ['activity'] as const,
  list: (f: ActivityFilter) => ['activity', 'list', f] as const,
  people: ['activity', 'people'] as const,
  deleted: ['activity', 'deleted'] as const,
};

export function useActivity(filter: ActivityFilter) {
  return useInfiniteQuery({
    queryKey: activityKeys.list(filter),
    initialPageParam: '',
    queryFn: ({ pageParam }) => {
      const p = activityParams(filter);
      p.set('limit', '50');
      if (pageParam) p.set('cursor', pageParam);
      return api.get<Paginated<AuditLogDto>>(`/audit-logs?${p.toString()}`);
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    placeholderData: (prev) => prev,
  });
}

export function useActivityPeople() {
  return useQuery({ queryKey: activityKeys.people, queryFn: () => api.get<AuditPersonDto[]>('/audit-logs/people') });
}

export function useDeletedRecords() {
  return useQuery({ queryKey: activityKeys.deleted, queryFn: () => api.get<DeletedRecordDto[]>('/deleted-records') });
}

/** A restore can bring back anything (customers, jobs, staff...), so every list is refreshed. */
export function useRestore() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (record: DeletedRecordDto) => api.post(record.restorePath),
    onSuccess: () => qc.invalidateQueries(),
  });
}
