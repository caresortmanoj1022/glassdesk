import { ExportsCard } from '@/components/reports/exports-card';
import { PageHeader } from '@/components/ui/card';

export const metadata = { title: 'Reports' };

export default function Page() {
  return (
    <>
      <PageHeader title="Reports" description="Sales, unpaid invoices and stock value reports are on the way. For now, download your records here." />
      <ExportsCard />
    </>
  );
}
