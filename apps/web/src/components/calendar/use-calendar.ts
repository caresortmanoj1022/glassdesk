'use client';

import type {
  CalendarEventDetailDto,
  CalendarEventDto,
  CalendarStaffDto,
  RescheduleInput,
} from '@glassdesk/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

/** Wire format of a reschedule (ISO strings; the API parses them with rescheduleSchema). */
export interface RescheduleRequest {
  id: string;
  scheduledStart: string;
  scheduledEnd: string;
  assignedUserId?: RescheduleInput['assignedUserId'];
  isDropOff?: boolean;
}

export interface Range {
  from: string;
  to: string;
}

export const calendarKeys = {
  all: ['calendar'] as const,
  events: (r: Range | null) => ['calendar', 'events', r] as const,
  detail: (id: string) => ['calendar', 'event', id] as const,
  staff: ['calendar', 'staff'] as const,
};

export function useCalendarEvents(range: Range | null) {
  return useQuery({
    queryKey: calendarKeys.events(range),
    queryFn: () =>
      api.get<CalendarEventDto[]>(
        `/calendar/events?from=${encodeURIComponent(range!.from)}&to=${encodeURIComponent(range!.to)}`,
      ),
    enabled: !!range,
    placeholderData: (prev) => prev,
    refetchInterval: 60_000,
  });
}

export function useCalendarEvent(id: string | null) {
  return useQuery({
    queryKey: calendarKeys.detail(id ?? ''),
    queryFn: () => api.get<CalendarEventDetailDto>(`/calendar/events/${id}`),
    enabled: !!id,
  });
}

export function useCalendarStaff() {
  return useQuery({ queryKey: calendarKeys.staff, queryFn: () => api.get<CalendarStaffDto[]>('/calendar/staff') });
}

export function useReschedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: RescheduleRequest) =>
      api.patch<CalendarEventDto>(`/calendar/events/${id}`, body),
    onSettled: () => qc.invalidateQueries({ queryKey: calendarKeys.all }),
  });
}
