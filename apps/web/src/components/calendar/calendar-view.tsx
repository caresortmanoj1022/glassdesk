'use client';

import type { DateSelectArg, EventClickArg, EventContentArg, EventDropArg, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin, { type EventResizeDoneArg } from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import luxonPlugin from '@fullcalendar/luxon3';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { APP_CONFIG, type CalendarEventDto, type MeResponse } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { CarFront, ChevronLeft, ChevronRight, KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/api';
import { DATE, WEEKDAY_DATE_TIME } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { colorMap, UNASSIGNED } from './colors';
import { EventDialog } from './event-dialog';
import { useCalendarEvents, useCalendarStaff, useReschedule, type Range } from './use-calendar';

type ViewName = 'timeGridDay' | 'timeGridWeek' | 'dayGridMonth' | 'listWeek';
const VIEWS: { id: ViewName; label: string }[] = [
  { id: 'timeGridDay', label: 'Day' },
  { id: 'timeGridWeek', label: 'Week' },
  { id: 'dayGridMonth', label: 'Month' },
  { id: 'listWeek', label: 'List' },
];
const VIEW_KEY = 'gd.calendar.view';

function initialView(): ViewName {
  try {
    const saved = window.localStorage.getItem(VIEW_KEY) as ViewName | null;
    if (saved && VIEWS.some((v) => v.id === saved)) return saved;
  } catch {
    // storage unavailable: fall through
  }
  return window.innerWidth < 768 ? 'timeGridDay' : 'timeGridWeek';
}

interface Toast {
  text: string;
  tone: 'success' | 'danger';
  undo?: () => void;
}

export function CalendarView({ me }: { me: MeResponse }) {
  const calendarRef = useRef<FullCalendar>(null);
  const router = useRouter();
  const canBook = me.permissions.includes('jobs.write');
  const [view, setView] = useState<ViewName>(initialView);
  const [title, setTitle] = useState('');
  const [range, setRange] = useState<Range | null>(null);
  const [filter, setFilter] = useState<'all' | 'unassigned' | string>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const events = useCalendarEvents(range);
  const staff = useCalendarStaff();
  const reschedule = useReschedule();

  const active = me.locations.find((l) => l.id === me.activeLocationId);
  const timeZone = active?.timezone ?? APP_CONFIG.defaultTimezone;
  const showLocation = !active && me.locations.length > 1;
  const locationCode = useMemo(() => new Map(me.locations.map((l) => [l.id, l.code])), [me.locations]);
  const colors = useMemo(() => colorMap((staff.data ?? []).map((s) => s.id)), [staff.data]);
  // Opening hours of the location being viewed, or of every location when viewing all.
  const hours = useMemo(() => {
    const shops = active ? [active] : me.locations;
    const opens = shops.map((l) => l.opensAt).sort()[0] ?? '08:00';
    const closes = shops.map((l) => l.closesAt).sort().at(-1) ?? '17:00';
    const hour = (t: string, add: number) => Math.min(24, Math.max(0, Number(t.slice(0, 2)) + add));
    const pad = (h: number) => `${String(h).padStart(2, '0')}:00:00`;
    return {
      business: shops.map((l) => ({ daysOfWeek: l.openDays, startTime: l.opensAt, endTime: l.closesAt })),
      // At least 7 am to 7 pm, so a job booked a little outside the hours is still on screen.
      slotMin: pad(Math.min(7, hour(opens, -1))),
      slotMax: pad(Math.max(19, hour(closes, closes.endsWith(':00') ? 1 : 2))),
      scroll: `${opens}:00`,
      latestClose: closes,
    };
  }, [active, me.locations]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.undo ? 8000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const visible = useMemo(() => {
    const list = events.data ?? [];
    if (filter === 'all') return list;
    if (filter === 'unassigned') return list.filter((e) => !e.assignedUser);
    return list.filter((e) => e.assignedUser?.id === filter);
  }, [events.data, filter]);

  const fcEvents: EventInput[] = useMemo(
    () =>
      visible.map((e) => ({
        id: e.id,
        start: e.start,
        end: e.end,
        title: e.title,
        editable: e.canReschedule,
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        extendedProps: { event: e },
      })),
    [visible],
  );

  const fmt = useCallback(
    (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-CA', { timeZone, ...opts }).format(new Date(iso)),
    [timeZone],
  );

  const move = (arg: EventDropArg | EventResizeDoneArg) => {
    const ev = arg.event.extendedProps.event as CalendarEventDto;
    const start = arg.event.start!.toISOString();
    const end = (arg.event.end ?? arg.event.start)!.toISOString();
    reschedule.mutate(
      { id: ev.id, scheduledStart: start, scheduledEnd: end },
      {
        onSuccess: () =>
          setToast({
            tone: 'success',
            text: `#${ev.number} moved to ${DateTime.fromISO(start, { zone: timeZone }).toFormat(WEEKDAY_DATE_TIME)}`,
            undo: () =>
              reschedule.mutate(
                { id: ev.id, scheduledStart: ev.start, scheduledEnd: ev.end },
                { onSuccess: () => setToast({ tone: 'success', text: `#${ev.number} moved back` }) },
              ),
          }),
        onError: (e) => {
          arg.revert();
          setToast({ tone: 'danger', text: errorMessage(e) });
        },
      },
    );
  };

  const api = () => calendarRef.current?.getApi();
  /**
   * Tap (or drag across) empty time to book a job there. A single tap gives a
   * one-hour slot. In the month grid a tap opens that day instead, because a
   * day has no time to book yet.
   */
  const book = (arg: DateSelectArg) => {
    api()?.unselect();
    if (arg.allDay) {
      setView('timeGridDay');
      api()?.changeView('timeGridDay', arg.startStr);
      return;
    }
    // The calendar runs in the location's time zone, so keep the wall-clock time it shows.
    const start = DateTime.fromISO(arg.startStr, { setZone: true });
    let end = DateTime.fromISO(arg.endStr, { setZone: true });
    // A single tap books an hour, cut short at closing time.
    if (end.diff(start, 'minutes').minutes <= 30) {
      const [h, m] = (active?.closesAt ?? hours.latestClose).split(':').map(Number) as [number, number];
      const closing = start.set({ hour: h, minute: m, second: 0, millisecond: 0 });
      const hour = start.plus({ hours: 1 });
      end = hour <= closing ? hour : closing > end ? closing : end;
    }
    const q = new URLSearchParams({ date: start.toISODate()!, start: start.toFormat('HH:mm'), end: end.toFormat('HH:mm') });
    if (filter !== 'all' && filter !== 'unassigned') q.set('tech', filter);
    router.push(`/jobs/new?${q.toString()}`);
  };

  const changeView = (v: ViewName) => {
    setView(v);
    api()?.changeView(v);
    try {
      window.localStorage.setItem(VIEW_KEY, v);
    } catch {
      // ignore
    }
  };

  const renderEvent = (arg: EventContentArg) => {
    const e = arg.event.extendedProps.event as CalendarEventDto;
    const color = e.assignedUser ? (colors.get(e.assignedUser.id) ?? UNASSIGNED) : UNASSIGNED;
    const time = `${fmt(e.start, { hour: 'numeric', minute: '2-digit' })}–${fmt(e.end, { hour: 'numeric', minute: '2-digit' })}`;
    const isList = arg.view.type.startsWith('list');
    const isMonth = arg.view.type === 'dayGridMonth';
    if (isList) {
      return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold">#{e.number}</span>
          <span>{e.customerName}</span>
          <span className="text-muted">{e.title}</span>
          {e.vehicle && <span className="text-muted">· {e.vehicle}</span>}
          <span className="ml-auto text-muted">{e.assignedUser?.name ?? 'Unassigned'}</span>
        </div>
      );
    }
    return (
      <div
        className={cn(
          'gd-event flex h-full w-full flex-col overflow-hidden rounded-md border-l-4 px-1.5 py-1 text-left text-xs leading-snug text-fg',
          e.status === 'QUOTE' && 'border-dashed opacity-80',
          !e.canReschedule && 'gd-event-locked',
        )}
        style={{ borderLeftColor: color.solid, backgroundColor: color.soft }}
        data-testid="calendar-event"
      >
        <div className="flex items-center gap-1 font-semibold">
          {!isMonth && <span>{time}</span>}
          {isMonth && <span>{fmt(e.start, { hour: 'numeric', minute: '2-digit' })}</span>}
          <span className="truncate">#{e.number}</span>
          {e.isDropOff && <KeyRound className="size-3 shrink-0" aria-label="Drop-off" />}
          {showLocation && <span className="ml-auto rounded bg-white/70 px-1 text-[10px]">{locationCode.get(e.locationId)}</span>}
        </div>
        <div className="truncate font-medium">{e.customerName}</div>
        {!isMonth && <div className="truncate text-muted">{e.title}</div>}
        {!isMonth && e.vehicle && (
          <div className="flex items-center gap-1 truncate text-muted">
            <CarFront className="size-3 shrink-0" />
            {e.vehicle}
          </div>
        )}
        {e.status !== 'SCHEDULED' && !isMonth && (
          <span className="mt-auto self-start rounded bg-white/80 px-1 text-[10px] font-medium uppercase">
            {e.status === 'QUOTE' ? 'Quote' : e.status.replace('_', ' ').toLowerCase()}
          </span>
        )}
      </div>
    );
  };

  const counts = {
    total: visible.length,
    dropOffs: visible.filter((e) => e.isDropOff).length,
  };

  return (
    <div className="flex flex-col gap-4">
      {/* toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => api()?.today()}>
            Today
          </Button>
          <Button variant="ghost" size="icon" aria-label="Previous" onClick={() => api()?.prev()}>
            <ChevronLeft className="!size-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next" onClick={() => api()?.next()}>
            <ChevronRight className="!size-5" />
          </Button>
          <h2 className="ml-1 text-lg font-semibold" data-testid="calendar-title">
            {title}
          </h2>
        </div>
        <div className="flex rounded-lg border border-border bg-surface p-1 lg:ml-auto" role="tablist" aria-label="Calendar view">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              role="tab"
              aria-selected={view === v.id}
              onClick={() => changeView(v.id)}
              className={cn(
                'h-9 flex-1 rounded-md px-4 text-sm font-medium lg:flex-none pointer-coarse:h-11',
                view === v.id ? 'bg-primary text-primary-fg' : 'text-muted hover:bg-surface-2',
              )}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* technician filter + legend */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Filter by technician">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
          Everyone
        </FilterChip>
        {staff.data?.map((s) => (
          <FilterChip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)} color={colors.get(s.id)?.solid}>
            {s.name}
          </FilterChip>
        ))}
        <FilterChip active={filter === 'unassigned'} onClick={() => setFilter('unassigned')} color={UNASSIGNED.solid}>
          Unassigned
        </FilterChip>
        <span className="ml-auto text-sm text-muted">
          {counts.total} appointment{counts.total === 1 ? '' : 's'}
          {counts.dropOffs > 0 && ` · ${counts.dropOffs} drop-off${counts.dropOffs === 1 ? '' : 's'}`}
          {events.isFetching && ' · updating…'}
        </span>
      </div>

      <div className={cn('gd-calendar rounded-[var(--radius-card)] border border-border bg-surface p-2', reschedule.isPending && 'opacity-80')}>
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, dayGridPlugin, listPlugin, interactionPlugin, luxonPlugin]}
          initialView={view}
          timeZone={timeZone}
          headerToolbar={false}
          height="auto"
          firstDay={1}
          allDaySlot={false}
          slotMinTime={hours.slotMin}
          slotMaxTime={hours.slotMax}
          scrollTime={hours.scroll}
          slotDuration="00:30:00"
          snapDuration="00:15:00"
          businessHours={hours.business}
          // Closed (grey) time can't be booked: the API refuses it too, per location.
          selectConstraint="businessHours"
          eventConstraint="businessHours"
          nowIndicator
          expandRows
          dayMaxEvents={3}
          eventMinHeight={36}
          eventLongPressDelay={250}
          longPressDelay={250}
          eventDurationEditable
          eventStartEditable
          events={fcEvents}
          eventContent={renderEvent}
          eventClick={(arg: EventClickArg) => setSelected(arg.event.id)}
          selectable={canBook}
          select={book}
          eventDrop={move}
          eventResize={move}
          datesSet={(arg) => {
            setTitle(arg.view.title);
            setRange({ from: arg.start.toISOString(), to: arg.end.toISOString() });
          }}
          dayHeaderFormat={view === 'timeGridWeek' ? { weekday: 'short', day: 'numeric' } : undefined}
          // Day/month/year in numbers, as the client asked (luxon patterns, via the luxon plugin).
          views={{
            timeGridDay: { titleFormat: `cccc ${DATE}` },
            timeGridWeek: { titleFormat: DATE },
            dayGridMonth: { titleFormat: 'LLLL yyyy' },
            listWeek: { titleFormat: DATE, listDayFormat: 'cccc', listDaySideFormat: DATE },
          }}
          noEventsText="No appointments"
        />
      </div>
      {events.isError && <p className="text-sm text-danger">{errorMessage(events.error)}</p>}

      <EventDialog id={selected} timeZone={timeZone} onClose={() => setSelected(null)} onSaved={(text) => setToast({ tone: 'success', text })} />

      {toast && (
        <div
          role="status"
          className={cn(
            'fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl px-4 py-3 text-sm shadow-lg',
            toast.tone === 'success' ? 'bg-fg text-white' : 'bg-danger text-white',
          )}
        >
          {toast.text}
          {toast.undo && (
            <button
              className="h-9 rounded-md px-3 font-semibold underline pointer-coarse:h-11"
              onClick={() => {
                const undo = toast.undo!;
                setToast(null);
                undo();
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  color,
  children,
}: {
  active: boolean;
  onClick: () => void;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium pointer-coarse:h-11',
        active ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface text-fg hover:bg-surface-2',
      )}
    >
      {color && <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />}
      {children}
    </button>
  );
}
