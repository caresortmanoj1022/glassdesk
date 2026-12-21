# GlassDesk

Shop management web app for an auto glass business (windshield replacement, rock chip repair, glass sales).
Client: Perfect Auto Glass, Nisku, Alberta. It replaces a generic SaaS tool the client uses today.

- This is an original product. Never imitate another product's UI, wording or branding.
- "GlassDesk" is a placeholder name. It lives only in `APP_CONFIG` in `packages/shared/src/config.ts`. Never hard-code it anywhere else.
- Full brief: `requirement.txt`. Hinglish developer guide: `understanding-project.md`. Phases: `docs/roadmap.md`.

## Business context
- Alberta, Canada. Currency CAD, 5% GST, timezone `America/Edmonton`.
- **Everything is location-based.** Jobs, calendar, stock, staff and reports belong to a location. The owner sees all locations.
- Customers are retail walk-ins and business accounts (dealerships, fleets). Business accounts pay many invoices with one payment, get monthly statements, and need a PO number on each invoice.
- The shop floor uses a shared iPad, so the UI is tablet-first and touch-friendly (44px minimum touch targets). Office staff use desktop. Phones must also work.
- About 1,850 historical jobs will be migrated from CSV later. Keep `legacyRef` columns and the original numbers.
- Job workflow: `QUOTE → SCHEDULED → IN_PROGRESS → COMPLETED → INVOICED → PAID`, plus `CANCELLED`.

## Stack
pnpm monorepo:
- `apps/web`: Next.js App Router, TypeScript, Tailwind v4, shadcn-style components in `src/components/ui`, TanStack Query.
- `apps/api`: NestJS, Prisma, PostgreSQL.
- `packages/shared`: zod schemas, enums, permissions, money/tax helpers, `APP_CONFIG`. Used by both apps.

Other pieces:
- Queue: BullMQ + Redis. It is configured but unused until phase 9.
- Auth: email + password with argon2id. The session token sits in an httpOnly cookie, and the DB stores only its sha256.
- The web app calls the API through the Next.js rewrite `/api/*` → API, so cookies are same-origin.
- Tests: Vitest (shared units, api integration against a real Postgres test DB) and Playwright (`apps/web/e2e`).

## Commands
```bash
pnpm install
docker compose up -d                 # Postgres + Redis (or a native Postgres on :5432)
cp .env.example .env                 # then adjust; never commit .env
pnpm db:migrate                      # prisma migrate dev
pnpm db:seed                         # realistic fake data
pnpm dev                             # shared (watch) + api :4000 + web :3000
pnpm lint
pnpm typecheck
pnpm test                            # unit + api integration (uses DATABASE_URL_TEST)
pnpm e2e:db                          # build/reset the glassdesk_e2e database (deploy + seed)
pnpm dev:e2e                         # dev stack on glassdesk_e2e, login rate limit raised
pnpm test:e2e                        # Playwright; refuses to run unless the app uses the e2e DB
pnpm demo:db                         # build/reset glassdesk_demo for recordings (see demo-data/README.md)
pnpm dev:demo / pnpm start:demo      # dev or built app on glassdesk_demo
pnpm --filter @glassdesk/api prisma migrate dev --name <change>   # new migration
```
Seed logins all use the password `Password123!`:
- `owner@example.com` (owner, all locations)
- `manager.nisku@example.com` (manager, Nisku, PIN 9999)
- `tech1@example.com` (technician, Nisku, PIN 1111)
- `tech2@example.com` (technician, Leduc, PIN 2222)
- `ipad.nisku@example.com` (shared device, Nisku)

Testing notes:
- API integration tests run `prisma migrate deploy` on `DATABASE_URL_TEST`, and every test file truncates and re-seeds its own fixtures. The database name must contain "test".
- Prisma queries are lazy. When running code inside `runWithContext`, await inside the callback, or the query runs after the context has closed and the scoped client refuses it.
- Windows: `apps/api/vitest.config.ts` normalises the drive-letter case of the working directory. Otherwise Node loads `@nestjs/core` twice and DI fails.
- e2e: tests run on their own database, `glassdesk_e2e`, because the payments, counts and transfers they create can only be voided, never deleted. `scripts/with-db.mjs` swaps the database name in `DATABASE_URL` for one command, and `e2e/global-setup.ts` checks `/api/health` and refuses any database whose name lacks "e2e". `pnpm dev:e2e` raises `LOGIN_RATE_LIMIT` (default 10 per minute per IP).
- e2e: bookings must fall inside the location's opening hours (the seed opens Mon–Sat). Don't book at "now"; pick an open day and time.
- Demos are recorded on `glassdesk_demo`, rebuilt with `pnpm demo:db`. Never record on a database that e2e tests have touched.

## Engineering rules (non-negotiable)
1. **Location scoping lives in one place: `apps/api/src/prisma/location-scope.ts`.**
   - Services use `prisma.db`, the scoped client. It filters reads, guards writes and filters `include`s of scoped relations using the request context.
   - With no context it fails closed: it throws.
   - `prisma.system` is unscoped. Use it only for auth/session, audit writes, sequences, seed and migrations. Every new use needs a comment saying why.
   - Never add `locationId` filters by hand in handlers.
   - Every new location-scoped model must be added to `SCOPES` and covered by a test.
2. **Money is integer cents** (`Int`). Never use floats for money. Use the helpers in `packages/shared/src/money.ts`.
3. **Tax is calculated per line** (`round(subtotal × bps / 10000)`) and stored on the line and the invoice. Never recompute an issued invoice from current rates.
4. **Stock is never edited directly.** It is the sum of append-only ledger movements (phase 7).
5. **Job and invoice numbers are sequential per business and never reused.** Get them from `SequencesService.next(tx, key)` inside the same transaction that creates the record.
6. **Every state-changing action writes to the audit log** through `AuditService.record(tx, …)`, in the same transaction, with before/after. Secrets (password/PIN hashes) are redacted automatically.
7. **User-facing records are soft-deleted** with `deletedAt`, and there is a restore endpoint. Invoices and payments are **voided**, never deleted.
8. **Schema changes go through `prisma migrate` only.** DB names are snake_case via `@map`/`@@map`.
9. **Validation uses zod schemas from `@glassdesk/shared`** on both sides. The API uses `ZodValidationPipe`.
10. If the brief is ambiguous or looks wrong, stop and ask. Don't guess.

## Conventions
- Small commits with clear messages (`feat(api): …`, `fix(web): …`, `docs: …`).
- No secrets in git. `.env.example` lists every variable.
- Store timestamps in UTC (`timestamptz`). Display them in the location's timezone.
- Roles: `OWNER`, `MANAGER`, `TECHNICIAN`, `SHARED_DEVICE`. The permission map is in `packages/shared/src/permissions.ts`. Check permissions with the `@RequirePermission()` guard, not with role checks scattered through code.
- Shared iPad: it logs in as a `SHARED_DEVICE` account tied to one location. A technician unlocks it with a PIN, which sets `session.actingUserId`. The effective permissions are the acting user's, limited to the device's location. It auto-locks after 15 minutes idle.
