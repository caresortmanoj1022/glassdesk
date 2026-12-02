// Keep in sync with apps/api/prisma/schema.prisma (a test checks this).
export const ROLES = ['OWNER', 'MANAGER', 'TECHNICIAN', 'SHARED_DEVICE'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Owner',
  MANAGER: 'Manager',
  TECHNICIAN: 'Technician',
  SHARED_DEVICE: 'Shared device',
};

export const JOB_STATUSES = [
  'QUOTE',
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'INVOICED',
  'PAID',
  'CANCELLED',
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const CUSTOMER_TYPES = ['RETAIL', 'BUSINESS'] as const;
export type CustomerType = (typeof CUSTOMER_TYPES)[number];

export const ITEM_KINDS = ['SERVICE', 'PART'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

export const INVOICE_STATUSES = ['ISSUED', 'PARTIALLY_PAID', 'PAID', 'VOID'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const PAYMENT_METHODS = ['CASH', 'DEBIT', 'CREDIT_CARD', 'CHEQUE', 'E_TRANSFER', 'OTHER'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
