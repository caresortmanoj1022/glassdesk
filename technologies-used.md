# Technologies used

This lists the technology GlassDesk uses, why each piece was chosen, and where it lives in the repo.
Versions are the ones installed on 2 December 2026 (see `pnpm-lock.yaml` for the exact tree).

## At a glance

| Layer | Technology | Version |
|---|---|---|
| Language | TypeScript | 5.9 |
| Runtime | Node.js | 24.22.1 or later (older builds have Alberta's clocks an hour out, see below) |
| Package manager | pnpm workspaces (monorepo) | 9.15 |
| Frontend | Next.js (App Router) + React | 15.5 / 19.1 |
| Styling | Tailwind CSS + shadcn-style components (Radix UI) | 4.3 |
| Data fetching (web) | TanStack Query | 5 |
| Backend API | NestJS on Express | 11 |
| Database | PostgreSQL | 17 |
| ORM and migrations | Prisma | 6.19 |
| Validation | Zod (shared by web and API) | 3.25 |
| Auth | Email + password, argon2id, httpOnly session cookies | argon2 0.44 |
| Background jobs | BullMQ + Redis (set up now, used from phase 9) | BullMQ 5, Redis 7 |
| Unit and integration tests | Vitest + Supertest | 3.2 |
| End-to-end tests | Playwright | 1.65 |
| Local services | Docker Compose (Postgres + Redis) | – |
| Code quality | ESLint, typescript-eslint, Prettier | 9 / 8 / 3 |

## Repo layout

```
apps/web         Next.js frontend (tablet-first UI)
apps/api         NestJS backend, Prisma schema, migrations, seed
packages/shared  Code used by both: zod schemas, enums, permissions, money/tax helpers, APP_CONFIG
```

## Frontend (`apps/web`)
- **Next.js 15 (App Router):** pages under `src/app`.
  - `(auth)` holds the login page; `(app)` holds every page shown inside the signed-in app shell.
  - `next.config.ts` forwards `/api/*` to the API, so the browser only ever talks to one origin and the session cookie stays same-origin.
  - `src/middleware.ts` sends visitors without a session cookie to the login page.
- **React 19:** UI library.
- **Tailwind CSS 4:** styling. Design tokens (colours, radius) are defined once in `src/app/globals.css`.
- **shadcn-style components:** our own copies of button, input, card, dialog and dropdown in `src/components/ui`.
  - Built on **Radix UI** primitives (dialog, dropdown menu, slot) for accessibility.
  - **class-variance-authority**, **clsx** and **tailwind-merge** manage the class names.
- **lucide-react:** icons.
- **TanStack Query:** server state, caching and refetching (`src/lib/queries.ts`). Switching location refetches everything.
- **Zod:** the shared schemas validate forms before they are sent.

## Backend (`apps/api`)
- **NestJS 11 on Express:** modules for auth, locations, users, settings, audit, health and queue.
- **Prisma 6:** type-safe database client and migrations.
  - The schema is `prisma/schema.prisma`; migrations are in `prisma/migrations`.
  - Changes go only through `prisma migrate`.
  - A Prisma client extension (`src/prisma/location-scope.ts`) is the single place where location scoping is enforced.
- **PostgreSQL 17:** main database.
  - Also used for a partial unique index, check constraints and an append-only trigger on the audit log.
- **argon2 (argon2id):** password and PIN hashing.
- **cookie-parser:** reads the httpOnly session cookie. Sessions are stored in Postgres as a sha256 of the token.
- **@nestjs/throttler:** login rate limiting.
- **AsyncLocalStorage (Node built-in):** per-request context (user, acting technician, locations), used by the location scoping and the audit log.
- **BullMQ + Redis:** background queue for the QuickBooks sync (phase 9). Queues are created only when first used.
- **dotenv / dotenv-cli:** load the repo-root `.env`.
- **@faker-js/faker:** realistic fake data in the seed script (`prisma/seed.ts`).
- **tsx:** runs the TypeScript seed script directly.

## Shared code (`packages/shared`)
- **Zod schemas:** one definition of every request body, used by the web forms and the API's `ZodValidationPipe`.
- **Enums and permissions:** roles, statuses and the permission map per role.
- **Money and tax helpers:** integer cents, no floating point, GST calculated and rounded per line.
- **`APP_CONFIG`:** the product name and defaults (CAD, `en-CA`, `America/Edmonton`). The name "GlassDesk" is a placeholder and is defined only here.
- Compiled with `tsc` to CommonJS, so both Next.js and NestJS can use it.

## Testing
- **Vitest:**
  - unit tests in `packages/shared` (money, tax, permissions)
  - integration tests in `apps/api/test`, run against a real Postgres test database (`glassdesk_test`)
- **unplugin-swc / SWC:** compiles the API's TypeScript for Vitest with decorator metadata, which NestJS needs.
- **Supertest:** sends HTTP requests to the NestJS app in tests.
- **@nestjs/testing:** builds the app module inside tests.
- **Playwright:** browser tests in `apps/web/e2e`, run in both a desktop and an iPad viewport.

## Tooling and dev environment
- **pnpm workspaces:** one install and one lockfile for all packages.
- **TypeScript (strict):** shared base config in `tsconfig.base.json`.
- **ESLint 9 (flat config) + typescript-eslint + eslint-plugin-react-hooks:** one config at the root.
- **Prettier:** formatting.
- **Nest CLI:** builds the API and runs it in watch mode during development.
- **Docker Compose:** Postgres 17 and Redis 7 for local development. On this Windows machine Postgres is installed natively (winget) instead.
- **Git + GitHub:** private repo, small commits on `main`.

## Planned additions (not installed yet)

| When | Technology | Purpose |
|---|---|---|
| Milestone 3 | File storage (local disk or S3-compatible, not chosen yet) | Job photos |
| Milestone 5 | PDF generation library (not chosen yet) | PDF invoices and statements |
| Milestone 8 | QuickBooks Online API (OAuth 2.0) | Accounting sync |
| Milestone 10 | Production hosting, HTTPS, backups, monitoring (not chosen yet) | Go-live |
| If the client wants reminders (Q12) | SMS and email provider (not chosen yet) | Appointment and job-done messages |

## Time zone rules
Alberta stopped turning its clocks back on 1 November 2026 and stays on UTC-6 all year. Node carries its own copy of the time zone rules, so a Node older than 24.22.1 (rules 2026b or earlier) shows every local time an hour out. PostgreSQL 17.12 and current browsers already have the new rule. The API compares its rules with the database's at start-up and on `/health` (`clock: "out-of-date"`), and the e2e tests refuse to run while they differ. Until Node can be updated, `ICU_TIMEZONE_FILES_DIR` can point at a folder with newer ICU `.res` files (from unicode-org/icu-data, `tzdata/icunew/<version>/44/le`).
