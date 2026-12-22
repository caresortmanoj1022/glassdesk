import type { PurchaseOrderStatus } from '@glassdesk/shared';
import { Badge } from '@/components/ui/card';
import { ORDER_STATUS_TONE, orderStatusLabel } from './use-purchasing';

export function OrderStatusBadge({ status }: { status: PurchaseOrderStatus }) {
  return <Badge tone={ORDER_STATUS_TONE[status]}>{orderStatusLabel(status)}</Badge>;
}
