import { ComingSoon } from '@/components/coming-soon';

export const metadata = { title: 'Invoices' };

export default function Page() {
  return <ComingSoon title="Invoices" milestone={5} summary="PDF invoices with GST, payments across many invoices, and monthly statements." />;
}
