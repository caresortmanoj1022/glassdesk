import { z } from 'zod';
import { formatDate, formatDateTime } from '../dates';
import { formatCents } from '../money';
import { uuid } from './common';
import { isoDaySchema } from './export';

export const auditQuerySchema = z
  .object({
    entityType: z.string().max(50).optional(),
    entityId: z.string().max(100).optional(),
    /** Done by this person: logged in as them, or unlocked the shop iPad as them. */
    userId: uuid.optional(),
    action: z.string().max(50).optional(),
    /** Days (YYYY-MM-DD) in the business's time zone, both inclusive. */
    from: isoDaySchema.optional(),
    to: isoDaySchema.optional(),
    limit: z.coerce.number().int().min(1).max(200).default(50),
    /** Audit log id to continue after (descending). */
    cursor: z
      .string()
      .regex(/^\d+$/)
      .optional(),
  })
  .refine((v) => !v.from || !v.to || v.from <= v.to, { path: ['to'], message: 'The end date is before the start date' });
export type AuditQuery = z.infer<typeof auditQuerySchema>;

export interface AuditLogDto {
  id: string;
  occurredAt: string;
  userId: string | null;
  userName: string | null;
  actingUserId: string | null;
  actingUserName: string | null;
  locationId: string | null;
  entityType: string;
  entityId: string;
  action: string;
  /** What the entry is about, e.g. "Job #1042" or "Customer Jane Smith". */
  label: string;
  /** Page in the app showing the record, if there is one. */
  link: string | null;
  before: unknown;
  after: unknown;
}

/** Someone who appears in the activity log the caller can see. */
export interface AuditPersonDto {
  id: string;
  name: string;
}

/** Plain names for the kinds of record in the activity log. Unknown kinds show as they are. */
export const AUDIT_ENTITY_LABELS: Record<string, string> = {
  BusinessSettings: 'Business settings',
  CatalogItem: 'Price list item',
  Import: 'Import from the old system',
  Customer: 'Customer',
  Disclaimer: 'Disclaimer',
  Invoice: 'Invoice',
  Job: 'Job',
  JobNote: 'Job note',
  JobPhoto: 'Job photo',
  Location: 'Location',
  Payment: 'Payment',
  PriceTier: 'Price level',
  PurchaseOrder: 'Purchase order',
  QuickBooksConnection: 'QuickBooks connection',
  QuickBooksSync: 'QuickBooks sending',
  Session: 'Session',
  StockCount: 'Stock count',
  StockMovement: 'Stock adjustment',
  StockSetting: 'Low-stock level',
  StockTransfer: 'Stock transfer',
  Supplier: 'Supplier',
  TaxRate: 'Tax rate',
  User: 'User',
  Vehicle: 'Vehicle',
};

/** Plain words for what was done. Unknown actions show with underscores as spaces. */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  create: 'Created',
  import: 'Brought over from the old system',
  legacy_import: 'Old system imported',
  update: 'Changed',
  delete: 'Deleted',
  restore: 'Restored',
  status: 'Status changed',
  reschedule: 'Rescheduled',
  move: 'Moved to another shop',
  stock: 'Parts used from stock',
  void: 'Voided',
  payment: 'Payment recorded',
  place: 'Placed',
  receive: 'Delivery received',
  cancel: 'Cancelled',
  close: 'Closed',
  count: 'Counted',
  post: 'Posted',
  adjust: 'Stock adjusted',
  login: 'Signed in',
  logout: 'Signed out',
  login_failed: 'Sign-in failed',
  login_locked: 'Sign-in locked',
  switch_location: 'Switched location',
  device_unlock: 'Unlocked iPad',
  device_lock: 'Locked iPad',
  pin_failed: 'Wrong PIN',
  pin_locked: 'PIN locked',
  set_pin: 'PIN set',
  clear_pin: 'PIN removed',
  change_password: 'Changed password',
  reset_password: 'Password reset',
  set_locations: 'Locations changed',
  connect: 'Connected',
  disconnect: 'Disconnected',
  quickbooks_mode: 'QuickBooks setup changed',
  quickbooks_location: 'QuickBooks location set',
  quickbooks_preferences: 'QuickBooks preferences changed',
  quickbooks_keys: 'QuickBooks app keys changed',
  quickbooks_accounting: 'QuickBooks accounts and tax codes chosen',
  retry: 'Tried again',
};

export const auditEntityLabel = (type: string) => AUDIT_ENTITY_LABELS[type] ?? type;
export const auditActionLabel = (action: string) => AUDIT_ACTION_LABELS[action] ?? action.replace(/_/g, ' ');

// ───────── What changed

export interface AuditChange {
  field: string;
  /** e.g. "Scheduled start", "Unit price". */
  label: string;
  from: string;
  to: string;
}

/** Bookkeeping columns and ids: noise to a person reading the log. */
const HIDDEN_FIELDS = new Set(['id', 'createdAt', 'updatedAt', 'searchText', 'passwordHash', 'pinHash', 'sortOrder']);
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/;
const MAX_TEXT = 120;
/** Fields holding codes like IN_PROGRESS or E_TRANSFER, shown as "In progress", "E transfer". */
const CODE_FIELDS = new Set(['status', 'fromStatus', 'toStatus', 'method', 'role', 'kind', 'type', 'reason']);

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** "scheduledStart" → "Scheduled start", "unitPriceCents" → "Unit price", "rateBps" → "Rate". */
export function fieldLabel(field: string): string {
  const base = field.replace(/(Cents|Bps)$/, '') || field;
  const words = base
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/\b(po|gst|vin|pin)\b/g, (w) => w.toUpperCase());
  return words.charAt(0).toUpperCase() + words.slice(1);
}


/** One value as a person would read it. */
export function formatAuditValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') {
    if (field.endsWith('Cents')) return formatCents(value);
    if (field.endsWith('Bps')) return `${value / 100}%`;
    return String(value);
  }
  if (typeof value === 'string') {
    if (CODE_FIELDS.has(field) && /^[A-Z][A-Z_]*$/.test(value)) {
      const words = value.replace(/_/g, ' ').toLowerCase();
      return words.charAt(0).toUpperCase() + words.slice(1);
    }
    if (ISO_TIME.test(value)) {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) return formatDateTime(d);
    }
    if (ISO_DAY.test(value)) return formatDate(value);
    return value.length > MAX_TEXT ? `${value.slice(0, MAX_TEXT - 1)}…` : value;
  }
  const json = JSON.stringify(value);
  return json.length > MAX_TEXT ? `${json.slice(0, MAX_TEXT - 1)}…` : json;
}

/**
 * Fields that differ between an entry's before and after, oldest value first. Only when both
 * sides are objects (a change); a create or a sign-in has nothing to compare.
 */
export function auditChanges(before: unknown, after: unknown): AuditChange[] {
  if (!isRecord(before) || !isRecord(after)) return [];
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  const changes: AuditChange[] = [];
  for (const field of fields) {
    if (HIDDEN_FIELDS.has(field) || /Ids?$/.test(field)) continue;
    const a = before[field];
    const b = after[field];
    if (JSON.stringify(a ?? null) === JSON.stringify(b ?? null)) continue;
    changes.push({ field, label: fieldLabel(field), from: formatAuditValue(field, a), to: formatAuditValue(field, b) });
  }
  return changes;
}

// ───────── Deleted records

/** Kinds of record that are soft-deleted and can be restored from the Deleted items screen. */
export const DELETED_RECORD_TYPES = ['Customer', 'Vehicle', 'Job', 'JobNote', 'JobPhoto', 'CatalogItem', 'PriceTier', 'Disclaimer', 'Supplier', 'User', 'Location'] as const;
export type DeletedRecordType = (typeof DELETED_RECORD_TYPES)[number];

export const deletedRecordsQuerySchema = z.object({
  type: z.enum(DELETED_RECORD_TYPES).optional(),
  q: z.string().trim().max(100).optional(),
});
export type DeletedRecordsQuery = z.infer<typeof deletedRecordsQuerySchema>;

export interface DeletedRecordDto {
  type: DeletedRecordType;
  id: string;
  /** e.g. "Job #1042", "Jane Smith". */
  label: string;
  /** A second line: customer, vehicle, the start of a note. */
  detail: string | null;
  deletedAt: string;
  deletedBy: string | null;
  /** POST here to restore it. */
  restorePath: string;
  /** Where to open it once restored. */
  link: string | null;
}
