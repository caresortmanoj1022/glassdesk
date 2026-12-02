import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Stock' };

export default function Page() {
  return <ComingSoon title="Stock" milestone={6} summary="Glass stock per location, low-stock list and transfers between locations." />;
}
