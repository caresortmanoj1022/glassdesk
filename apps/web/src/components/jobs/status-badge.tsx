import { JOB_STATUS_LABELS, type JobStatus } from '@glassdesk/shared';
import { Badge } from '@/components/ui/card';

const TONE: Record<JobStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  QUOTE: 'warning',
  SCHEDULED: 'primary',
  IN_PROGRESS: 'primary',
  COMPLETED: 'success',
  INVOICED: 'success',
  PAID: 'success',
  CANCELLED: 'danger',
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return <Badge tone={TONE[status]}>{JOB_STATUS_LABELS[status]}</Badge>;
}
