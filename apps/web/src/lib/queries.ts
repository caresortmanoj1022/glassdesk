'use client';

import type {
  BusinessSettingsDto,
  DeviceUserOption,
  LocationDto,
  MeResponse,
  Permission,
  UserDto,
} from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from './api';

export const keys = {
  me: ['me'] as const,
  locations: (includeDeleted: boolean) => ['locations', { includeDeleted }] as const,
  users: (includeDeleted: boolean) => ['users', { includeDeleted }] as const,
  settings: ['settings', 'business'] as const,
  deviceUsers: ['device', 'users'] as const,
};

export function useMe() {
  return useQuery({ queryKey: keys.me, queryFn: () => api.get<MeResponse>('/auth/me'), staleTime: 30_000 });
}

/**
 * A list's search text, starting from `?q=` in the address so links from the header search box
 * ("See all") open the list already filtered.
 */
export function useUrlSearchText(): [string, (text: string) => void] {
  const fromUrl = useSearchParams().get('q') ?? '';
  const [text, setText] = useState(fromUrl);
  useEffect(() => setText(fromUrl), [fromUrl]);
  return [text, setText];
}

export function useCan(permission: Permission): boolean {
  const me = useMe().data;
  return !!me?.permissions.includes(permission);
}

export function useLocations(includeDeleted = false) {
  return useQuery({
    queryKey: keys.locations(includeDeleted),
    queryFn: () => api.get<LocationDto[]>(`/locations${includeDeleted ? '?includeDeleted=true' : ''}`),
  });
}

export function useUsers(includeDeleted = false) {
  return useQuery({
    queryKey: keys.users(includeDeleted),
    queryFn: () => api.get<UserDto[]>(`/users${includeDeleted ? '?includeDeleted=true' : ''}`),
  });
}

export function useBusinessSettings() {
  return useQuery({ queryKey: keys.settings, queryFn: () => api.get<BusinessSettingsDto>('/settings/business') });
}

export function useDeviceUsers(enabled: boolean) {
  return useQuery({
    queryKey: keys.deviceUsers,
    queryFn: () => api.get<DeviceUserOption[]>('/auth/device/users'),
    enabled,
  });
}

/** Switching location changes what every query returns, so refetch everything. */
export function useSwitchLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (locationId: string | null) => api.put<MeResponse>('/auth/session/location', { locationId }),
    onSuccess: async (me) => {
      qc.setQueryData(keys.me, me);
      await qc.invalidateQueries();
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => window.location.assign('/login'),
  });
}
