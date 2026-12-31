# Developer guide

How the shop management app for Perfect Auto Glass is built, how to run it, and the rules every change follows. Read this with [CLAUDE.md](../CLAUDE.md), which holds the non-negotiable engineering rules in short form. The client's brief is [requirement.txt](../requirement.txt); phases and status are in [roadmap.md](roadmap.md).

The product name is a placeholder that lives only in `APP_CONFIG` (`packages/shared/src/config.ts`). Never type it anywhere else.

## Contents

1. [The repository](#1-the-repository)
2. [Getting it running](#2-getting-it-running)
3. [How a request flows](#3-how-a-request-flows)
4. [The rules, and where each is enforced](#4-the-rules-and-where-each-is-enforced)
5. [Auth, roles and the shared iPad](#5-auth-roles-and-the-shared-ipad)
6. [Modules](#6-modules)
7. [Background work: QuickBooks](#7-background-work-quickbooks)
8. [Testing](#8-testing)
9. [Adding a feature: checklist](#9-adding-a-feature-checklist)
10. [Gotchas](#10-gotchas)

## 1. The repository

A pnpm monorepo with two apps and one shared package.

| Path | What it is |
| --- | --- |
| `apps/api` | NestJS API on port 4000. Prisma 6 on PostgreSQL 17. One folder per module under `src/`. |
| `apps/api/prisma` | `schema.prisma`, migrations, `seed.ts` (realistic fake data), `import-legacy.ts` (old-system import command) |
| `apps/web` | Next.js 15 App Router on port 3000, Tailwind 4, TanStack Query. Screens under `src/app/(app)`, components under `src/components`, shadcn-style primitives in `src/components/ui`. |
| `apps/web/e2e` | Playwright tests, plus the demo recorder |
| `packages/shared` | Zod schemas and DTO types, enums, the permission map, money/tax/date helpers, `APP_CONFIG`. Built to `dist` and used by both apps. |
| `scripts/with-db.mjs` | Runs a command against another database on the same server (e2e, demo, trial imports) |
| `docs/` | This guide, the roadmap, the old-system import ([legacy-import.md](legacy-import.md)) |
| `demo-data/` | How the demo database for client videos is built |

`storage/` (job photos in local mode) and `.env` are not committed. Client data files (such as Urable exports) never go in the repository; the repository is public.

## 2. Getting it running

Prerequisites:

- Node 24.22.1 or newer. Older Node 24 builds have time zone data from before Alberta moved to UTC-6 all year (1 Nov 2026), and every Alberta time comes out an hour wrong. `/api/health` reports `clock` status.
- pnpm 9 (`packageManager` pins 9.15.9).
- PostgreSQL 17 on :5432 (`docker compose up -d`, or a native install).
- Redis 6.2+ on :6379 for the QuickBooks queue (on Windows, Memurai works).

```bash
pnpm install
cp .env.example .env          # every variable is listed and explained there
pnpm db:migrate               # prisma migrate dev
pnpm db:seed                  # 2 shops, 5 users, customers, jobs, invoices, stock
pnpm dev                      # shared (watch) + api :4000 + web :3000
```

Seed logins all use the password `Password123!`: `owner@example.com`, `manager.nisku@example.com` (PIN 9999), `tech1@example.com` (PIN 1111), `tech2@example.com` (PIN 2222), `ipad.nisku@example.com` (shared device).

Everyday commands:

| Command | Does |
| --- | --- |
| `pnpm lint` / `pnpm typecheck` | Whole repo (typecheck builds shared first) |
| `pnpm test` | Shared unit tests and API integration tests |
| `pnpm build` / `pnpm start` | Production build and run (use this for e2e on a small machine) |
| `pnpm --filter @glassdesk/api prisma migrate dev --name <change>` | New migration. Always this form: `npx prisma` picks up a different Prisma major version. |
| `pnpm e2e:db`, `pnpm dev:e2e`, `pnpm test:e2e` | Build the e2e database, run the app on it, run Playwright |
| `pnpm demo:db`, `pnpm start:demo`, `pnpm demo:record` | Demo database and client video recording |
| `pnpm import:legacy …` | One-time import of the client's history ([legacy-import.md](legacy-import.md)) |

Databases on one server: `glassdesk` (everyday), `glassdesk_test` (integration tests, wiped each run), `glassdesk_e2e` (Playwright), `glassdesk_demo` (recordings). Keep them apart: e2e creates payments and counts that can only be voided, and they must never show in a client video.

## 3. How a request flows

The browser only talks to the web origin. Next.js rewrites `/api/*` to the API, so the session cookie is same-origin and no CORS is needed.

```mermaid
flowchart LR
  B[Browser] -->|/api/*| N[Next.js rewrite]
  N --> C[CsrfMiddleware<br/>client header + Origin]
  C --> R[Request context<br/>session → AuthContext]
  R --> G[AuthGuard<br/>signed in + @RequirePermission]
  G --> P[ZodValidationPipe<br/>schema from shared]
  P --> S[Service]
  S -->|prisma.db| L[location-scope.ts<br/>filters reads, guards writes]
  L --> DB[(PostgreSQL)]
  S -->|same transaction| A[AuditService.record]
```

- `common/csrf.middleware.ts`: every state-changing request must carry the `CLIENT_HEADER` (the web's `lib/api.ts` adds it) and, if an Origin is sent, it must be `WEB_ORIGIN`.
- `context/`: an `AsyncLocalStorage` request context. `requireAuth()` returns the `AuthContext`: user, acting user (shared iPad), effective permissions, `permittedLocationIds` and `scopeLocationIds` (the location chosen in the switcher, or all permitted ones).
- `auth/auth.guard.ts`: global guard. Routes are private unless marked `@Public()`; `@RequirePermission('x.y')` checks the permission map.
- Validation: controllers use `new ZodValidationPipe(schema)` with schemas from `@glassdesk/shared`; the web validates with the same schemas.
- Errors go through `common/exception.filter.ts`, which returns `{ message }` that the web shows as is. Write messages for shop staff.

On the web side, `lib/api.ts` wraps fetch (JSON or `FormData` uploads) and `lib/queries.ts` holds shared TanStack queries such as `useMe()`, which carries the user's permissions and locations. Screens hide what the user can't do, but the API is the authority.

## 4. The rules, and where each is enforced

| Rule | Where it lives | What to do |
| --- | --- | --- |
| Everything is location-scoped | `apps/api/src/prisma/location-scope.ts` | Use `prisma.db`. It ANDs a location filter into reads, updates and deletes, checks the location of creates and of updates that move a record, and filters `include`s. With no request context it throws. Never write `locationId` filters by hand. New location-scoped model → add it to `SCOPES` and test it. |
| The unscoped client is rare | `PrismaService.system` | Only for auth/sessions, audit writes, sequences, seed, migrations and the old-system import. Every use carries a comment saying why. |
| Money is integer cents | `packages/shared/src/money.ts` | `Int` columns, `formatCents`, `parseDollarsToCents`. No floats. |
| Tax per line | `calculateLine`, `sumLines` (shared) | `round(subtotal × bps / 10000)` per line, stored on the line and the invoice. An issued invoice is never recomputed from current rates. |
| Stock is a ledger | `stock/stock.service.ts` | Never edit a quantity. Post `StockMovement`s (append-only, enforced by a DB trigger). Completing a job posts its parts; reopening posts them back (`syncJob`). |
| Gap-free numbers | `SequencesService.next(tx, key)` | Job, invoice, order, count and transfer numbers come from it, inside the transaction that creates the record. Never reused. |
| Every change is audited | `AuditService.record(tx, …)` | Same transaction, with before/after. Password and PIN hashes are redacted automatically. `audit_logs` is append-only (DB trigger). Add a label for a new action in `AUDIT_ACTION_LABELS`. |
| Soft delete and void | services + `Settings → Deleted items` | User-facing records get `deletedAt` and a restore endpoint. Invoices and payments are voided, never deleted. |
| Row locks for money | `prisma/row-lock.ts` | `lockRows(tx, table, ids)` before reading what you will change (payments, invoices, jobs), so concurrent requests queue instead of double-counting. |
| Schema changes | `prisma migrate` only | snake_case names via `@map`/`@@map`. Deploy new migrations to every database you use. |
| Times | `timestamptz` in UTC | Display in the location's time zone (`America/Edmonton`). Dates shown DD/MM/YYYY. |

## 5. Auth, roles and the shared iPad

- Email and password, hashed with argon2id (`auth/password.ts`). The session token sits in an httpOnly cookie; the database stores only its sha256 (`auth/session.service.ts`). Sessions slide (`SESSION_TTL_HOURS`). Sign-in is rate-limited per IP (`LOGIN_RATE_LIMIT`) and accounts lock after repeated failures.
- Roles: `OWNER`, `MANAGER`, `TECHNICIAN`, `SHARED_DEVICE`. Permissions per role are in `packages/shared/src/permissions.ts`; check them with `@RequirePermission()`, never with role comparisons. Owner-only examples: `catalog.manage`, `quickbooks.manage`, `jobs.move`, `data.import`, `locations.all`.
- Shared iPad: a `SHARED_DEVICE` account tied to one location. A technician or manager unlocks it with a PIN, which sets `session.actingUserId`. Effective permissions are the acting user's, limited to the device's location, and audit entries carry both ids. The web locks it after 15 minutes idle (`components/layout/use-idle-lock.ts`); PIN failures are throttled.
- Location switcher: owners can choose "All locations" (`scopeLocationIds = 'ALL'`). Cross-shop actions (stock transfers, moving a job) require it.

## 6. Modules

| Module | API (`apps/api/src`) | Web (`apps/web/src/app/(app)`) | Notes |
| --- | --- | --- | --- |
| Auth, users, locations, settings | `auth`, `users`, `locations`, `settings` | `/settings/*`, `/account` | Opening hours per location (`locations/opening-hours.ts`) bound every booking |
| Customers and vehicles | `customers` | `/customers` | Global (not per location). Retail or business; terms, PO required, GST number, price level, tax exempt |
| Price list | `catalog` | `/price-list` | Services and parts, price levels with overrides, tax rates, invoice disclaimer |
| Jobs | `jobs` | `/jobs`, `/today` | Status machine in `JOB_TRANSITIONS` (shared). Editable until completed. Notes, photos (`storage/`), status history. `POST /jobs/:id/move` moves a job, its open invoice and payments made only for it to another shop (owner, All locations). |
| Calendar | `calendar` | `/calendar` | Day/week/month, drag to reschedule (audited) |
| Invoices and payments | `invoices`, `payments`, `statements` | `/invoices` | Invoice is a snapshot of the job, with a PDF (`invoice-pdf.ts`). One payment can be allocated across invoices; the rest is credit. Monthly statements. |
| Stock | `stock` | `/stock` | Ledger, adjustments, low-stock levels, counts, transfers |
| Ordering | `purchasing` | `/ordering` | Suppliers, purchase orders linked to jobs, partial receiving into stock |
| QuickBooks | `quickbooks`, `queue` | `/settings/quickbooks` | See section 7 |
| Search | `search` | header box | Jobs, customers, invoices, items, orders; only kinds the user may see |
| Reports and exports | `reports`, `exports` | `/reports` | Sales, unpaid, stock value; CSV downloads (formula-guarded, BOM for Excel) |
| Activity and restore | `audit` | `/settings/audit`, `/settings/deleted` | Audit log UI with filters; restore of soft-deleted records |
| Old-system import | `legacy-import` | `/settings/import` | Template or Urable export → one all-or-nothing transaction ([legacy-import.md](legacy-import.md)) |
| Health | `health` | — | DB and clock check, names the database in use |

## 7. Background work: QuickBooks

QuickBooks Online is fed from an outbox, so the app never waits on Intuit.

1. A service that issues or voids an invoice, records a payment or receives a supplier bill calls `QuickBooksOutbox.record(tx, …)` in its own transaction. It writes a `quickbooks_syncs` row only if the shop has a connection and the record is dated on or after the QuickBooks start date.
2. After commit, the row id goes on the BullMQ queue `quickbooks-sync` (`queue/queue.service.ts`, Redis). A sweep re-queues anything left pending after a restart.
3. The worker runs under `runAsBackground` (owner-level scope, no audit entries; the sync log is its record), sends the record, and stores the QuickBooks id in `quickbooks_links`.

Modes: one QuickBooks company for all shops (shops tagged as QuickBooks locations), or one company per shop. App keys come from `.env` or from Settings, where the secret is encrypted with `QUICKBOOKS_TOKEN_KEY`. Not yet trialled against a real Intuit sandbox.

## 8. Testing

| Layer | Where | Runs on |
| --- | --- | --- |
| Shared unit tests | `packages/shared/src/*.test.ts` | Vitest |
| API integration tests | `apps/api/test/*.test.ts` | Vitest against `DATABASE_URL_TEST` (name must contain "test"). `prisma migrate deploy` runs first; each file calls `seedFixtures()`, which truncates everything and creates two shops (AAA "Alpha", BBB "Bravo"), staff at each, a job and an invoice at each shop, and a payment at Bravo. |
| End to end | `apps/web/e2e/*.spec.ts` | Playwright against `glassdesk_e2e`; `global-setup.ts` refuses any other database |

API test helpers (`test/helpers.ts`): `createApp()` boots the real Nest app, `loginAs(app, EMAILS.x)` returns a client with a session cookie, `albertaTime(day, time)` gives the UTC instant of an Alberta wall-clock time using the same tz rules as the API. Run one file with:

```bash
cd apps/api && pnpm exec dotenv -e ../../.env -- vitest run test/jobs.test.ts
```

e2e bookings must fall inside opening hours (the seed opens Monday to Saturday), so never book at "now".

## 9. Adding a feature: checklist

- Schema change → `prisma migrate dev --name …`, snake_case `@map`s. A new location-scoped model → `SCOPES` in `location-scope.ts` + a test in `location-scope.test.ts`.
- Input → a zod schema and DTO type in `packages/shared/src/schemas`, exported from `index.ts`.
- Endpoint → `@RequirePermission(...)`, `ZodValidationPipe`, `UuidPipe` on ids. A new permission goes in `permissions.ts` and in each role that should have it.
- Service → `prisma.db.$transaction`, `lockRows` where money or status changes, `AuditService.record` with before/after, numbers from `SequencesService`.
- Web → a screen under `src/app/(app)`, hidden behind the same permission via `useMe()`. 44px minimum touch targets; works on the iPad and on a phone.
- Tests → integration tests for the rules and refusals; e2e when it is a main workflow.
- Words → plain wording, original to this product; never copy another product's UI, wording or branding.
- Commit → small, `feat(api): …` / `fix(web): …` / `docs: …`. No secrets, no client data.

## 10. Gotchas

- **Prisma queries are lazy.** Inside `runWithContext`, await inside the callback, or the query runs after the context has closed and the scoped client refuses it.
- **Windows drive letters.** `apps/api/vitest.config.ts` normalises the working directory's drive-letter case; otherwise Node loads `@nestjs/core` twice and dependency injection fails.
- **Alberta time.** UTC-6 all year from 1 Nov 2026. A Node with older tz data is an hour out; tests use `albertaTime()` rather than a fixed offset. The health endpoint warns when the clock rules are stale.
- **Memory.** On an 8 GB machine run e2e against the built app (`pnpm build`, then `pnpm start` on the e2e database), not `pnpm dev`.
- **Prisma CLI.** Use `pnpm --filter @glassdesk/api prisma …`; `npx prisma` may fetch a different major version.
- **Photos.** `STORAGE_DRIVER=local` keeps files in `storage/`. A hosted deployment needs cloud storage (R2 or S3).
- **Sharing the database.** Never record a client video on a database that e2e tests touched; rebuild `glassdesk_demo` with `pnpm demo:db`.
