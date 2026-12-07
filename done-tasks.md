# Done tasks

Last updated: 7 December 2026. Covers client milestone 1 (Foundation), the calendar, and the customers half of milestone 2.
Open work is in [pending-tasks.md](pending-tasks.md).

## Planning and documents
- [x] Read the brief (`requirement.txt`) and proposed the folder structure, the Prisma schema for modules 1–6 and the phase 1 API routes. The owner approved them with the default answers.
- [x] `understanding-project.md`: developer guide in Hinglish, plus a section mapping the client development plan (1 Dec 2026) to our modules.
- [x] `CLAUDE.md`: context, engineering rules, commands, seed logins and testing notes.
- [x] `docs/roadmap.md`: the ten modules as phases, mapped to the client milestones and weeks.
- [x] Private GitHub repo `glassdesk`, with small commits pushed to `main`.

## Local environment
- [x] PostgreSQL 17 installed with winget and running as a Windows service.
- [x] `glassdesk` role created, plus two databases: `glassdesk` (dev) and `glassdesk_test` (tests).
- [x] pnpm 9 installed. Playwright Chromium installed.
- [x] `.env` created from `.env.example` (`.env` is git-ignored).

## Repo scaffold
- [x] pnpm monorepo with `apps/api`, `apps/web` and `packages/shared`.
- [x] Shared TypeScript base config, ESLint (flat config), Prettier, `.gitattributes` (LF line endings).
- [x] `docker-compose.yml` for Postgres 17 and Redis 7, with an init script that creates the test database.
- [x] `.env.example` listing every variable, with no secrets.
- [x] Root scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `db:migrate`, `db:deploy`, `db:seed`, `db:reset`.

## Shared package (`packages/shared`)
- [x] `APP_CONFIG`: the product name lives only here.
- [x] Enums (roles, job and invoice statuses, payment methods and others). A test keeps them in sync with Prisma.
- [x] Permission map per role, with a `can()` helper.
- [x] Money helpers: integer cents, parsing without floats, CAD formatting.
- [x] Per-line tax calculation (`calculateLine`, `sumLines`), rounding half away from zero.
- [x] Zod schemas for auth, locations, users, business settings and the audit log, used by both API and web.
- [x] 11 unit tests (money, tax, permissions).

## Database (`apps/api/prisma`)
- [x] Full schema for modules 1–6: business settings, locations, users, memberships, sessions, audit log, number sequences, customers, vehicles, price tiers, tax rates, disclaimers, catalogue, jobs and their lines, notes, photos and status history, invoices and their lines, payments, payment allocations.
- [x] snake_case table and column names, UUID ids, `timestamptz`, `deleted_at` on user-facing records.
- [x] First migration, plus hand-written SQL for:
  - at most one non-void invoice per job (partial unique index)
  - a single-row business settings table
  - positive payment and allocation amounts
  - an append-only audit log (a trigger blocks UPDATE and DELETE)
  - starting rows for the job and invoice number sequences
- [x] Seed script with realistic fake data: 2 locations (Nisku, Leduc), 5 users, 30 customers (20 retail, 10 business), 60 vehicles, 20 services, 12 glass parts, 3 price tiers, 100 jobs across all statuses, 70 invoices and 56 payments (3 of them pay several invoices at once).

## API (`apps/api`, NestJS)
- [x] Request context (AsyncLocalStorage) holding the user, acting technician, permitted locations and active location.
- [x] **Central location scoping** in `src/prisma/location-scope.ts`:
  - filters reads, updates and deletes
  - checks creates, and updates that move a record to another location
  - filters list relations pulled in through `include`, `select` and `_count`
  - blocks nested writes into location-scoped tables
  - refuses all queries when no user is logged in
  - a test checks that every table is classified as location-scoped, global or system-only
- [x] Login with argon2id hashing and httpOnly session cookies. The database stores only a sha256 of the session token.
- [x] Lockout after 5 failed logins (15 minutes) and a per-IP login rate limit.
- [x] Logout, change password, sessions that expire after inactivity, and sign-out everywhere on password reset or delete.
- [x] Shared-device mode: technician list, PIN unlock and lock, PIN lockout, auto-lock after 15 minutes idle.
- [x] CSRF protection: a custom header is required on writes, and the Origin is checked.
- [x] Permission guard (`@RequirePermission`), public routes (`@Public`), device-only routes (`@DeviceOnly`).
- [x] Locations: list, get, create, update, soft delete, restore. Only the owner can change them. The last location can't be deleted.
- [x] Users:
  - list, get, create and update
  - set locations, reset password, set or remove PIN
  - soft delete and restore
  - managers can only manage technicians and shared devices at their own locations
  - the last owner is protected
- [x] Business settings: read and update (owner only).
- [x] Audit log: written in the same transaction as each change, with secrets redacted, and paged reads.
- [x] Gap-free number service (`SequencesService`) for job and invoice numbers.
- [x] Health endpoint. Error filter that maps errors to 403/404/409. Zod validation pipe.
- [x] BullMQ queue service, created lazily so the API runs without Redis until phase 9.
- [x] 51 integration tests against a real Postgres database: auth (14), location scoping (17), shared device (8), users and locations admin (6), enum sync (6).

## Web (`apps/web`, Next.js)
- [x] `/api/*` proxied to the API, so cookies stay on the same origin. Security headers.
- [x] Middleware that sends you to the login page when there's no session cookie.
- [x] Responsive app shell: full sidebar on desktop and iPad landscape, icon rail on iPad portrait, slide-out menu on phones, 44px touch targets.
- [x] Location switcher ("All locations" for the owner; managers see only their own location).
- [x] User menu: change password, sign out, and lock on the shared device.
- [x] Shared iPad screen: pick your name, then a large PIN pad.
- [x] Pages: login, dashboard, settings index, locations, users, business settings, activity log, change password.
- [x] "Coming in milestone N" pages for jobs, calendar, customers, invoices, stock, ordering and reports.
- [x] shadcn-style UI components (button, input, card, badge, dialog, dropdown).
- [x] Friendly message when the login rate limit is hit.
- [x] 8 Playwright tests on desktop and iPad: wrong password, owner switching location and signing out, manager seeing only their own location, iPad PIN unlock and lock.

## Calendar (client milestone 4, brought forward for the demo)
- [x] API:
  - `GET /calendar/events` (date range, technician filter, cancelled jobs hidden)
  - `GET /calendar/events/:id` (detail with lines and notes)
  - `PATCH /calendar/events/:id` (move, resize, reassign, drop-off; audited)
  - `GET /calendar/staff`
- [x] Rules:
  - only quotes, scheduled and in-progress jobs can be moved
  - the assigned technician must work at the job's location
  - appointments are at most 12 hours long
  - location scoping comes from the scoped client
- [x] Web:
  - Day, Week, Month and List views in the location's timezone
  - colour per technician, with filter chips that double as the legend
  - drag to move, drag the edge to resize, with Undo
  - tap an appointment for customer, vehicle, VIN, work, GST and notes
  - edit the time, technician and drop-off without dragging (for touch users)
- [x] 10 API integration tests for the calendar (61 API tests in total).
- [x] Seed clusters jobs around today, skips Sundays, and gives business accounts half the jobs (4 multi-invoice payments).

## Customers (client milestone 2, first half)
- [x] API:
  - `GET /customers` (search, type filter, paging), `GET /customers/:id`, `GET /customers/:id/history`
  - `POST`, `PATCH`, `DELETE /customers/:id` and `POST /customers/:id/restore`
  - vehicles under `/customers/:id/vehicles` (add, edit, remove, restore)
  - `GET /customers/price-tiers` for the price level picker
- [x] Rules:
  - a business needs a company name; a retail customer needs a first or last name
  - the display name is built by the API
  - a VIN has 17 characters without I, O or Q, and can't be saved twice
  - customers and vehicles are shared by all locations; their jobs, invoices and balance are location-scoped
  - every change is audited
- [x] Web: customer list with search and filter, customer page (contact, vehicles, account figures, jobs, invoices), add and edit forms.
- [x] 13 API integration tests (74 API tests in total) and 2 browser tests.
- [x] Calendar browser tests now pass on desktop and iPad (16 browser tests in total).

## Checks run at the end of milestone 1
- [x] `pnpm lint`: clean
- [x] `pnpm typecheck`: clean
- [x] `pnpm test`: 62 passing (11 shared + 51 API)
- [x] `pnpm test:e2e`: 8 passing
- [x] `next build` and `nest build`: succeed
