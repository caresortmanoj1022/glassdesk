import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Calendar' };

export default function Page() {
  return <ComingSoon title="Calendar" milestone={4} summary="Day, week and month views for each location, with drag to reschedule." />;
}
