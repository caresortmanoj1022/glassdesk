import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Jobs' };

export default function Page() {
  return <ComingSoon title="Jobs" milestone={3} summary="Quotes and jobs from quote to paid, with vehicle, line items, GST, PO number, notes and photos." />;
}
