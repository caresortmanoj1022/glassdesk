import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Customers' };

export default function Page() {
  return <ComingSoon title="Customers" milestone={2} summary="Retail and business customers, their vehicles, history and balance." />;
}
