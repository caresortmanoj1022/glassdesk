import { APP_CONFIG, STOCK_COUNT_STATUS_LABELS, type StockCountStatus } from '@glassdesk/shared';
import { DateTime } from 'luxon';
import { Badge } from '@/components/ui/card';

/** A time in the business's timezone, e.g. "17 Dec 2026, 9:30 AM". */
export const when = (iso: string) => DateTime.fromISO(iso).setZone(APP_CONFIG.defaultTimezone).toFormat('d LLL yyyy, h:mm a');

export function CountStatusBadge({ status }: { status: StockCountStatus }) {
  return <Badge tone={status === 'OPEN' ? 'primary' : status === 'POSTED' ? 'success' : 'neutral'}>{STOCK_COUNT_STATUS_LABELS[status]}</Badge>;
}
