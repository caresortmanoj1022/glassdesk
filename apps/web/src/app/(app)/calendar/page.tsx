'use client';

import dynamic from 'next/dynamic';
import { PageHeader } from '@/components/ui/card';
import { useMe } from '@/lib/queries';

// FullCalendar measures the DOM, so render it only in the browser.
const CalendarView = dynamic(() => import('@/components/calendar/calendar-view').then((m) => m.CalendarView), {
  ssr: false,
  loading: () => <p className="text-muted">Loading calendar…</p>,
});

export default function CalendarPage() {
  const me = useMe().data;
  if (!me) return null;
  const active = me.locations.find((l) => l.id === me.activeLocationId);
  const canMove = me.permissions.includes('jobs.write');
  return (
    <>
      <PageHeader
        title="Calendar"
        description={`${active ? active.name : 'All locations'} · ${
          canMove ? 'Drag to move, drag the bottom edge to change length, or tap for details.' : 'Tap an appointment for details.'
        }`}
      />
      <CalendarView me={me} />
    </>
  );
}
