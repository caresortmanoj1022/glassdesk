import type { Role } from './enums';

export const PERMISSIONS = [
  'locations.read',
  'locations.manage',
  /** See every location, including "All locations" in the switcher. */
  'locations.all',
  'users.read',
  'users.manage',
  'settings.read',
  'settings.manage',
  'audit.read',
  'customers.read',
  'customers.write',
  /** See the price list (needed to add lines to jobs). */
  'catalog.read',
  /** Change prices, price levels, tax rates and disclaimers. Owner only by default. */
  'catalog.manage',
  'jobs.read',
  'jobs.write',
  /** Move a job, with its open invoice and the payments made only for it, to another shop. Owner only. */
  'jobs.move',
  'invoices.read',
  'invoices.write',
  'payments.write',
  /** See stock levels and history. */
  'stock.read',
  /** Adjust stock and set low-stock levels. */
  'stock.write',
  /** See suppliers and purchase orders, with costs. */
  'purchasing.read',
  /** Manage suppliers; write, place, receive and cancel purchase orders. */
  'purchasing.write',
  'reports.read',
  /** Bring in customers, jobs and unpaid invoices from the old system. Owner only. */
  'data.import',
  /** Connect and set up QuickBooks (owner). */
  'quickbooks.manage',
  'device.unlock',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const MANAGER: Permission[] = [
  'catalog.read',
  'locations.read',
  'users.read',
  'users.manage',
  'settings.read',
  'audit.read',
  'customers.read',
  'customers.write',
  'jobs.read',
  'jobs.write',
  'invoices.read',
  'invoices.write',
  'payments.write',
  'stock.read',
  'stock.write',
  'purchasing.read',
  'purchasing.write',
  'reports.read',
];

const TECHNICIAN: Permission[] = [
  'catalog.read',
  'locations.read',
  'settings.read',
  'customers.read',
  'customers.write',
  'jobs.read',
  'jobs.write',
  'stock.read',
];

const SHARED_DEVICE: Permission[] = ['locations.read', 'settings.read', 'catalog.read', 'jobs.read', 'device.unlock'];

export const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
  OWNER: new Set(PERMISSIONS.filter((p) => p !== 'device.unlock')),
  MANAGER: new Set(MANAGER),
  TECHNICIAN: new Set(TECHNICIAN),
  SHARED_DEVICE: new Set(SHARED_DEVICE),
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

/** Roles a manager may create or edit (and only within their own locations). */
export const MANAGER_MANAGEABLE_ROLES: readonly Role[] = ['TECHNICIAN', 'SHARED_DEVICE'];

/** Roles that may unlock a shared device with a PIN. */
export const PIN_ROLES: readonly Role[] = ['TECHNICIAN', 'MANAGER'];
