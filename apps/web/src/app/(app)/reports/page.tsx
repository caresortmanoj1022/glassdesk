import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Reports' };

export default function Page() {
  return <ComingSoon title="Reports" milestone={9} summary="Sales, unpaid invoices and stock value, by location." />;
}
