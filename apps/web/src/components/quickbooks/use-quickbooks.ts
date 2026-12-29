import type {
  QuickBooksAccountingDto,
  QuickBooksAccountingInput,
  QuickBooksAppKeysInput,
  QuickBooksPreferencesInput,
  QuickBooksSyncPageDto,
  QuickBooksSyncStatus,
  QuickBooksConnectStartDto,
  QuickBooksLocationOptionDto,
  QuickBooksMode,
  QuickBooksStatusDto,
} from '@glassdesk/shared';
import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const keys = {
  status: ['quickbooks'] as const,
  locations: ['quickbooks', 'locations'] as const,
  syncs: (status: QuickBooksSyncStatus | '') => ['quickbooks', 'syncs', status] as const,
};

/** The sync log, newest first, page by page. Refreshes while things are waiting. */
export function useQuickBooksSyncs(status: QuickBooksSyncStatus | '', live: boolean) {
  return useInfiniteQuery({
    queryKey: keys.syncs(status),
    queryFn: ({ pageParam }) => {
      const p = new URLSearchParams({ limit: '25' });
      if (status) p.set('status', status);
      if (pageParam) p.set('cursor', pageParam);
      return api.get<QuickBooksSyncPageDto>(`/quickbooks/syncs?${p}`);
    },
    initialPageParam: '' as string,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
    refetchInterval: live ? 10_000 : false,
  });
}

export function useRetrySync() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(`/quickbooks/syncs/${id}/retry`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.status }),
  });
}

export function useSetQuickBooksPreferences() {
  return useStatusMutation((input: QuickBooksPreferencesInput) =>
    api.put<QuickBooksStatusDto>('/quickbooks/preferences', input),
  );
}

export function useQuickBooks() {
  return useQuery({
    queryKey: keys.status,
    queryFn: () => api.get<QuickBooksStatusDto>('/quickbooks'),
    // Keep the waiting / failed counts current while something is on its way.
    refetchInterval: (q) => (q.state.data?.pending ? 10_000 : false),
  });
}

/** Locations set up inside the connected QuickBooks company. */
export function useQuickBooksLocations(enabled: boolean) {
  return useQuery({
    queryKey: keys.locations,
    queryFn: () => api.get<QuickBooksLocationOptionDto[]>('/quickbooks/locations'),
    enabled,
    retry: false,
  });
}

function useStatusMutation<V>(fn: (v: V) => Promise<QuickBooksStatusDto>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: (data) => qc.setQueryData(keys.status, data) });
}

export function useQuickBooksAccounting(connectionId: string) {
  return useQuery({
    queryKey: ['quickbooks', 'accounting', connectionId],
    queryFn: () => api.get<QuickBooksAccountingDto>(`/quickbooks/connections/${connectionId}/accounting`),
    retry: false,
  });
}

export function useSetQuickBooksAccounting(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: QuickBooksAccountingInput) =>
      api.put<QuickBooksAccountingDto>(`/quickbooks/connections/${connectionId}/accounting`, input),
    onSuccess: (data) => qc.setQueryData(['quickbooks', 'accounting', connectionId], data),
  });
}

export function useSetQuickBooksAppKeys() {
  return useStatusMutation((input: QuickBooksAppKeysInput) => api.put<QuickBooksStatusDto>('/quickbooks/app-keys', input));
}

export function useSetQuickBooksMode() {
  return useStatusMutation((mode: QuickBooksMode) => api.put<QuickBooksStatusDto>('/quickbooks/mode', { mode }));
}

export function useMapShop() {
  return useStatusMutation(({ id, quickbooksLocationId }: { id: string; quickbooksLocationId: string | null }) =>
    api.put<QuickBooksStatusDto>(`/quickbooks/shops/${id}`, { quickbooksLocationId }),
  );
}

/** Creates a QuickBooks Location named after the shop, and tags the shop with it. */
export function useCreateShopLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<QuickBooksStatusDto>(`/quickbooks/shops/${id}/create-location`),
    onSuccess: (data) => {
      qc.setQueryData(keys.status, data);
      void qc.invalidateQueries({ queryKey: keys.locations });
    },
  });
}

/** Asks for Intuit's sign-in link and sends the browser there; it comes back to this page. */
export function useConnectQuickBooks() {
  return useMutation({
    mutationFn: (locationId: string | null) =>
      api.post<QuickBooksConnectStartDto>('/quickbooks/connect', { locationId }),
    onSuccess: ({ url }) => window.location.assign(url),
  });
}

export function useDisconnectQuickBooks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/quickbooks/connections/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.status }),
  });
}
