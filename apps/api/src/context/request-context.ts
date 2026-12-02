import { AsyncLocalStorage } from 'node:async_hooks';
import type { Permission, Role } from '@glassdesk/shared';

export type LocationIds = readonly string[] | 'ALL';

export interface AuthContext {
  sessionId: string;
  /** Logged-in account (the shared device account on the iPad). */
  userId: string;
  /** Technician who unlocked a shared device, if any. */
  actingUserId: string | null;
  /** Role of the logged-in account. */
  role: Role;
  /** Role whose permissions apply now (acting user's role on a shared device). */
  effectiveRole: Role;
  permissions: ReadonlySet<Permission>;
  /** Every location this user may access. */
  permittedLocationIds: LocationIds;
  /** Location chosen in the switcher; null = all permitted. */
  activeLocationId: string | null;
  /** Locations that location-scoped business data is filtered to (active, or all permitted). */
  scopeLocationIds: LocationIds;
}

export interface RequestContext {
  requestId: string;
  ip?: string;
  userAgent?: string;
  auth?: AuthContext;
}

const storage = new AsyncLocalStorage<RequestContext>();

export function runWithContext<T>(ctx: RequestContext, fn: () => T): T {
  return storage.run(ctx, fn);
}

export function currentContext(): RequestContext | undefined {
  return storage.getStore();
}

export function currentAuth(): AuthContext | undefined {
  return storage.getStore()?.auth;
}

export function requireAuth(): AuthContext {
  const auth = currentAuth();
  if (!auth) throw new Error('No authenticated request context');
  return auth;
}
