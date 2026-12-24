/**
 * THE central place where location scoping is enforced.
 *
 * Every query made through `PrismaService.db` passes through this extension:
 *  - reads, updates and deletes on scoped models get a location filter ANDed in;
 *  - creates (and updates that move a record) are checked against the allowed locations;
 *  - `include` / `select` / `_count` of list relations pointing at scoped models are filtered;
 *  - system-only models (sessions, sequences) cannot be touched at all;
 *  - with no authenticated request context, every query throws (fail closed).
 *
 * Handlers must never add their own locationId filters. To scope a new model, add
 * it to SCOPES below and add a test in test/location-scope.test.ts.
 *
 * Known limits (by design, keep in mind when writing services):
 *  - raw SQL ($queryRaw / $executeRaw) is NOT scoped; only sequences and health use it;
 *  - to-one relations to a scoped model (e.g. PaymentAllocation.payment) are not filtered,
 *    because Prisma cannot filter a to-one include; the parent record is scoped instead;
 *  - nested writes into scoped models other than User.locations are rejected.
 */
import { Prisma, PrismaClient } from '@prisma/client';
import { currentAuth, type AuthContext } from '../context/request-context';

export class LocationScopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LocationScopeError';
  }
}

type Where = Record<string, unknown>;
type ScopeBasis = 'permitted' | 'active';

type CreateRule =
  /** data[field] must be an allowed location id */
  | { kind: 'column'; field: string }
  /** every data[field] must be an allowed location id (records that belong to two locations) */
  | { kind: 'columns'; fields: string[] }
  /** the parent record (data[field] -> parent model) must be visible */
  | { kind: 'parent'; field: string; parent: Prisma.ModelName }
  /** only a user who can see all locations may create */
  | { kind: 'allOnly' }
  /** nested `locations.create` memberships must all be allowed (and at least one) */
  | { kind: 'userMemberships' }
  /** append-only log: create allowed, update/delete never */
  | { kind: 'appendOnly' };

interface ScopeDef {
  /**
   * permitted = every location the user may access (used for staff/locations admin);
   * active    = the location picked in the switcher (used for business data).
   */
  basis: ScopeBasis;
  where: (ids: string[], auth: AuthContext) => Where;
  create: CreateRule;
  /** Ledger: rows are created (checked by `create`) but never updated or deleted. */
  appendOnly?: boolean;
}

const inIds = (ids: string[]) => ({ in: ids });

export const SCOPES: Partial<Record<Prisma.ModelName, ScopeDef>> = {
  Location: { basis: 'permitted', where: (ids) => ({ id: inIds(ids) }), create: { kind: 'allOnly' } },
  UserLocation: {
    basis: 'permitted',
    where: (ids) => ({ locationId: inIds(ids) }),
    create: { kind: 'column', field: 'locationId' },
  },
  User: {
    basis: 'permitted',
    // Staff at my locations, plus myself (and the technician acting on my device).
    where: (ids, auth) => ({
      OR: [
        { locations: { some: { locationId: inIds(ids) } } },
        { id: { in: [auth.userId, auth.actingUserId].filter((v): v is string => !!v) } },
      ],
    }),
    create: { kind: 'userMemberships' },
  },
  Job: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  JobLine: {
    basis: 'active',
    where: (ids) => ({ job: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'jobId', parent: 'Job' },
  },
  JobNote: {
    basis: 'active',
    where: (ids) => ({ job: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'jobId', parent: 'Job' },
  },
  JobPhoto: {
    basis: 'active',
    where: (ids) => ({ job: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'jobId', parent: 'Job' },
  },
  JobStatusChange: {
    basis: 'active',
    where: (ids) => ({ job: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'jobId', parent: 'Job' },
  },
  Invoice: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  InvoiceLine: {
    basis: 'active',
    where: (ids) => ({ invoice: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'invoiceId', parent: 'Invoice' },
  },
  Payment: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  PaymentAllocation: {
    basis: 'active',
    // Visible when the invoice it pays is visible.
    where: (ids) => ({ invoice: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'invoiceId', parent: 'Invoice' },
  },
  AuditLog: {
    basis: 'active',
    where: (ids) => ({ locationId: inIds(ids) }),
    create: { kind: 'appendOnly' },
  },
  StockMovement: {
    basis: 'active',
    where: (ids) => ({ locationId: inIds(ids) }),
    create: { kind: 'column', field: 'locationId' },
    appendOnly: true,
  },
  StockSetting: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  StockCount: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  StockCountLine: {
    basis: 'active',
    where: (ids) => ({ count: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'countId', parent: 'StockCount' },
  },
  // A transfer belongs to both locations: visible from either, created only by someone who can
  // write to both (in practice the owner, or a manager of both, viewing all locations).
  StockTransfer: {
    basis: 'active',
    where: (ids) => ({ OR: [{ fromLocationId: inIds(ids) }, { toLocationId: inIds(ids) }] }),
    create: { kind: 'columns', fields: ['fromLocationId', 'toLocationId'] },
    appendOnly: true,
  },
  StockTransferLine: {
    basis: 'active',
    where: (ids) => ({ transfer: { OR: [{ fromLocationId: inIds(ids) }, { toLocationId: inIds(ids) }] } }),
    create: { kind: 'parent', field: 'transferId', parent: 'StockTransfer' },
    appendOnly: true,
  },
  // A shop's own connection, plus the business-wide one (locationId null): an invoice issued at
  // Nisku must find the company it goes to. Tokens are encrypted; the endpoints are owner-only.
  QuickBooksConnection: {
    basis: 'permitted',
    where: (ids) => ({ OR: [{ locationId: null }, { locationId: inIds(ids) }] }),
    create: { kind: 'allOnly' },
  },
  // The QuickBooks sync log. Customers and items (no location) only for those who see every location.
  QuickBooksSync: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  PurchaseOrder: { basis: 'active', where: (ids) => ({ locationId: inIds(ids) }), create: { kind: 'column', field: 'locationId' } },
  PurchaseOrderLine: {
    basis: 'active',
    where: (ids) => ({ order: { locationId: inIds(ids) } }),
    create: { kind: 'parent', field: 'orderId', parent: 'PurchaseOrder' },
  },
};

/** Models the scoped client may never touch; use PrismaService.system (auth) or raw SQL (sequences). */
export const SYSTEM_ONLY: ReadonlySet<string> = new Set<Prisma.ModelName>(['Session', 'NumberSequence']);

/** Explicitly global models (no location). Listed so a test can prove every model is classified. */
export const GLOBAL_MODELS: ReadonlySet<string> = new Set<Prisma.ModelName>([
  'BusinessSettings',
  'Customer',
  'Vehicle',
  'PriceTier',
  'TaxRate',
  'Disclaimer',
  'CatalogItem',
  'CatalogItemPrice',
  'Supplier',
  'SupplierPart',
  // Which QuickBooks record each GlassDesk record became; holds ids only.
  'QuickBooksLink',
]);

const READ_WHERE_OPS = new Set([
  'findMany',
  'findFirst',
  'findFirstOrThrow',
  'findUnique',
  'findUniqueOrThrow',
  'count',
  'aggregate',
  'groupBy',
]);
const WRITE_WHERE_OPS = new Set(['update', 'updateMany', 'updateManyAndReturn', 'delete', 'deleteMany']);
const CREATE_OPS = new Set(['create', 'createMany', 'createManyAndReturn']);

// relation map from the generated DMMF: model -> field -> { target model, isList }
const relations = new Map<string, Map<string, { type: string; isList: boolean }>>();
for (const model of Prisma.dmmf.datamodel.models) {
  const fields = new Map<string, { type: string; isList: boolean }>();
  for (const f of model.fields) {
    if (f.kind === 'object') fields.set(f.name, { type: f.type, isList: f.isList });
  }
  relations.set(model.name, fields);
}

function idsFor(auth: AuthContext, basis: ScopeBasis): string[] | 'ALL' {
  const ids = basis === 'permitted' ? auth.permittedLocationIds : auth.scopeLocationIds;
  return ids === 'ALL' ? 'ALL' : [...ids];
}

function andWhere(where: unknown, extra: Where): Where {
  const w = (where ?? {}) as Where;
  const existing = w.AND;
  const and = existing === undefined ? [] : Array.isArray(existing) ? existing : [existing];
  return { ...w, AND: [...and, extra] };
}

/** Rewrites include/select trees so list relations into scoped models are filtered. */
function scopeTree(model: string, tree: unknown, auth: AuthContext): unknown {
  if (!tree || typeof tree !== 'object') return tree;
  const out: Record<string, unknown> = {};
  const rels = relations.get(model);
  for (const [key, value] of Object.entries(tree as Record<string, unknown>)) {
    if (key === '_count') {
      out[key] = scopeCount(model, value, auth);
      continue;
    }
    const rel = rels?.get(key);
    if (!rel || value === false || value === undefined) {
      out[key] = value;
      continue;
    }
    if (SYSTEM_ONLY.has(rel.type)) {
      throw new LocationScopeError(`Relation ${model}.${key} is system-only`);
    }
    const sub: Record<string, unknown> = value === true ? {} : { ...(value as object) };
    const def = SCOPES[rel.type as Prisma.ModelName];
    if (rel.isList && def) {
      const ids = idsFor(auth, def.basis);
      if (ids !== 'ALL') sub.where = sub.where ? andWhere(sub.where, def.where(ids, auth)) : def.where(ids, auth);
    }
    if (sub.include) sub.include = scopeTree(rel.type, sub.include, auth);
    if (sub.select) sub.select = scopeTree(rel.type, sub.select, auth);
    out[key] = value === true && Object.keys(sub).length === 0 ? true : sub;
  }
  return out;
}

function scopeCount(model: string, value: unknown, auth: AuthContext): unknown {
  if (value === true) {
    // _count: true counts every relation; force an explicit select instead.
    throw new LocationScopeError('Use _count: { select: { ... } } with the scoped client');
  }
  if (!value || typeof value !== 'object' || !('select' in value)) return value;
  const select = (value as { select: Record<string, unknown> }).select;
  const rels = relations.get(model);
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(select)) {
    const rel = rels?.get(key);
    const def = rel ? SCOPES[rel.type as Prisma.ModelName] : undefined;
    if (!rel || !def || v === false) {
      out[key] = v;
      continue;
    }
    const ids = idsFor(auth, def.basis);
    if (ids === 'ALL') {
      out[key] = v;
      continue;
    }
    const sub = v === true ? {} : { ...(v as object) };
    const w = (sub as { where?: unknown }).where;
    out[key] = { ...sub, where: w ? andWhere(w, def.where(ids, auth)) : def.where(ids, auth) };
  }
  return { ...(value as object), select: out };
}

function assertLocationAllowed(ids: string[] | 'ALL', locationId: unknown, model: string): void {
  if (ids === 'ALL') return;
  if (typeof locationId !== 'string' || !ids.includes(locationId)) {
    throw new LocationScopeError(`Not allowed to write ${model} at this location`);
  }
}

/** Rejects nested writes into scoped models (only User.locations is understood). */
function assertNoNestedScopedWrites(model: string, data: unknown): void {
  if (!data || typeof data !== 'object') return;
  const rels = relations.get(model);
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const rel = rels?.get(key);
    if (!rel || value === undefined) continue;
    if (model === 'User' && key === 'locations') continue;
    const isWrite =
      value && typeof value === 'object' &&
      Object.keys(value).some((k) => k !== 'connect' && k !== 'disconnect');
    if ((SCOPES[rel.type as Prisma.ModelName] || SYSTEM_ONLY.has(rel.type)) && isWrite) {
      throw new LocationScopeError(`Nested write ${model}.${key} is not allowed with the scoped client`);
    }
  }
}

/**
 * Records this request created through the guard, per model. A child written in the same
 * transaction as its parent (job lines right after the job) cannot see the parent through
 * `base`, which is outside the transaction. The parent already passed its own location check,
 * so it counts as visible. Keyed by the request's auth object, so nothing outlives the request.
 */
const createdInRequest = new WeakMap<AuthContext, Map<string, Set<string>>>();

function rememberCreated(auth: AuthContext, model: string, id: unknown): void {
  if (typeof id !== 'string') return;
  let byModel = createdInRequest.get(auth);
  if (!byModel) createdInRequest.set(auth, (byModel = new Map()));
  let set = byModel.get(model);
  if (!set) byModel.set(model, (set = new Set()));
  set.add(id);
}

function wasCreatedInRequest(auth: AuthContext, model: string, id: unknown): boolean {
  return typeof id === 'string' && !!createdInRequest.get(auth)?.get(model)?.has(id);
}

async function checkCreate(
  base: PrismaClient,
  model: string,
  def: ScopeDef,
  data: Record<string, unknown>,
  auth: AuthContext,
): Promise<void> {
  const ids = idsFor(auth, def.basis);
  const rule = def.create;
  switch (rule.kind) {
    case 'appendOnly':
      return;
    case 'allOnly':
      if (ids !== 'ALL') throw new LocationScopeError(`Only the owner can create ${model}`);
      return;
    case 'column':
      assertLocationAllowed(ids, data[rule.field], model);
      return;
    case 'columns':
      for (const field of rule.fields) assertLocationAllowed(ids, data[field], model);
      return;
    case 'parent': {
      if (ids === 'ALL') return;
      const parentId = data[rule.field];
      if (wasCreatedInRequest(auth, rule.parent, parentId)) return;
      const parentDef = SCOPES[rule.parent]!;
      const delegate = (base as unknown as Record<string, { count: (a: unknown) => Promise<number> }>)[
        lowerFirst(rule.parent)
      ]!;
      const visible =
        typeof parentId === 'string' &&
        (await delegate.count({ where: { AND: [{ id: parentId }, parentDef.where(ids, auth)] } })) === 1;
      if (!visible) throw new LocationScopeError(`Not allowed to write ${model} for this ${rule.parent}`);
      return;
    }
    case 'userMemberships': {
      if (ids === 'ALL') return;
      const nested = (data.locations as { create?: unknown; createMany?: { data?: unknown } } | undefined) ?? {};
      const raw = nested.create ?? nested.createMany?.data ?? [];
      const rows = (Array.isArray(raw) ? raw : [raw]) as { locationId?: unknown }[];
      if (rows.length === 0) throw new LocationScopeError('A new user must belong to one of your locations');
      for (const row of rows) assertLocationAllowed(ids, row.locationId, 'UserLocation');
      return;
    }
  }
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/**
 * Builds the scoped client. `base` is the raw client, used only for parent visibility checks.
 *
 * The extension only intercepts queries, so the client's API is exactly PrismaClient's; it is
 * typed as one. (Prisma's extended-client types made `Tx`, a union of both clients, too complex
 * for TypeScript once the schema grew.)
 */
export function createScopedClient(base: PrismaClient): ScopedPrismaClient {
  const scoped = base.$extends({
    name: 'location-scope',
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const auth = currentAuth();
          if (!auth) throw new LocationScopeError('No authenticated context; refusing database access');
          if (SYSTEM_ONLY.has(model)) throw new LocationScopeError(`${model} is system-only`);

          const a = { ...(args as Record<string, unknown>) };
          if (a.include) a.include = scopeTree(model, a.include, auth);
          if (a.select) a.select = scopeTree(model, a.select, auth);

          const def = SCOPES[model as Prisma.ModelName];
          if (!def) {
            // Global model: still guard nested writes and relation includes.
            if (CREATE_OPS.has(operation) || operation === 'update' || operation === 'upsert') {
              assertNoNestedScopedWrites(model, a.data ?? a.create);
              if (operation === 'upsert') assertNoNestedScopedWrites(model, a.update);
            }
            return query(a);
          }

          if ((def.create.kind === 'appendOnly' || def.appendOnly) && (WRITE_WHERE_OPS.has(operation) || operation === 'upsert')) {
            throw new LocationScopeError(`${model} is append-only`);
          }

          const ids = idsFor(auth, def.basis);

          if (READ_WHERE_OPS.has(operation) || WRITE_WHERE_OPS.has(operation)) {
            if (ids !== 'ALL') a.where = andWhere(a.where, def.where(ids, auth));
            if (operation === 'update' || operation === 'updateMany' || operation === 'updateManyAndReturn') {
              const data = a.data as Record<string, unknown>;
              assertNoNestedScopedWrites(model, data);
              if (def.create.kind === 'column' && data && def.create.field in data) {
                assertLocationAllowed(ids, data[def.create.field], model);
              }
              if (def.create.kind === 'parent' && data && def.create.field in data) {
                await checkCreate(base, model, def, data, auth);
              }
            }
            return query(a);
          }

          if (CREATE_OPS.has(operation)) {
            const rows = Array.isArray(a.data) ? a.data : [a.data];
            for (const row of rows as Record<string, unknown>[]) {
              assertNoNestedScopedWrites(model, row);
              await checkCreate(base, model, def, row, auth);
            }
            const created = await query(a);
            if (operation === 'create') rememberCreated(auth, model, (created as { id?: unknown } | null)?.id);
            return created;
          }

          if (operation === 'upsert') {
            if (ids !== 'ALL') a.where = andWhere(a.where, def.where(ids, auth));
            assertNoNestedScopedWrites(model, a.create);
            assertNoNestedScopedWrites(model, a.update);
            await checkCreate(base, model, def, a.create as Record<string, unknown>, auth);
            return query(a);
          }

          throw new LocationScopeError(`Operation ${operation} on ${model} is not supported by the scoped client`);
        },
      },
    },
  });
  return scoped as unknown as ScopedPrismaClient;
}

export type ScopedPrismaClient = PrismaClient;
