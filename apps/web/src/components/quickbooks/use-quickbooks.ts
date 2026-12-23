import type {
  QuickBooksConnectStartDto,
  QuickBooksLocationOptionDto,
  QuickBooksMode,
  QuickBooksStatusDto,
} from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const keys = {
  status: ['quickbooks'] as const,
  locations: ['quickbooks', 'locations'] as const,
};

export function useQuickBooks() {
  return useQuery({ queryKey: keys.status, queryFn: () => api.get<QuickBooksStatusDto>('/quickbooks') });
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

export function useSetQuickBooksMode() {
  return useStatusMutation((mode: QuickBooksMode) => api.put<QuickBooksStatusDto>('/quickbooks/mode', { mode }));
}

export function useMapShop() {
  return useStatusMutation(({ id, quickbooksLocationId }: { id: string; quickbooksLocationId: string | null }) =>
    api.put<QuickBooksStatusDto>(`/quickbooks/shops/${id}`, { quickbooksLocationId }),
  );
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
