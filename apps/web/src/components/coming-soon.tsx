import { Construction } from 'lucide-react';
import { Card, CardBody, PageHeader } from '@/components/ui/card';

export function ComingSoon({ title, milestone, summary }: { title: string; milestone: number; summary: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <CardBody className="flex flex-col items-center gap-3 py-16 text-center">
          <Construction className="size-10 text-muted" />
          <p className="text-lg font-medium">Coming in milestone {milestone}</p>
          <p className="max-w-md text-sm text-muted">{summary}</p>
        </CardBody>
      </Card>
    </>
  );
}
