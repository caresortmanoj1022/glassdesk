import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Ordering' };

export default function Page() {
  return <ComingSoon title="Ordering" milestone={7} summary="Suppliers, purchase orders and receiving stock." />;
}
