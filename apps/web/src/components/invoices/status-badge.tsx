import { INVOICE_STATUS_LABELS, type InvoiceStatus } from '@glassdesk/shared';
import { Badge } from '@/components/ui/card';

const TONE: Record<InvoiceStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  ISSUED: 'primary',
  PARTIALLY_PAID: 'warning',
  PAID: 'success',
  VOID: 'neutral',
};

export function InvoiceStatusBadge({ status, overdue }: { status: InvoiceStatus; overdue?: boolean }) {
  if (overdue) return <Badge tone="danger">Overdue</Badge>;
  return <Badge tone={TONE[status]}>{INVOICE_STATUS_LABELS[status]}</Badge>;
}
