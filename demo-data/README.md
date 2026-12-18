# Demo data

`demo.sql` is a full copy of the demo database as of 18 Dec 2026, for recording demos on another machine. It includes the seed data plus a week of activity:
- payments and statements;
- stock deliveries, jobs that used parts, stock counts and transfers between Nisku and Leduc;
- invoices #62–#70 from the week of 14 Dec.

What was changed in the copy:
- Every account's password is the seed password `Password123!`. PINs are the seed PINs (manager 9999, tech1 1111, tech2 2222).
- No login sessions are included.
- No job photos are included. Photo files are not in git.
- Customers left over from automated tests ("Erin Testcase…") are soft-deleted.

Left as they are for the demo video:
- Leduc Oilfield Services Fleet still owes invoices #42, #46 and #55 (pay them with one cheque on camera).
- At Nisku, GD-WS-1002 and GD-WS-1003 are below zero (a stock count fixes them on camera).

## Load it on a new machine

Loading **replaces everything** in the `glassdesk` database. Do not run `pnpm db:seed` afterwards: the seed wipes the data again.

1. Set up the project as usual: `pnpm install`, `cp .env.example .env`.
2. Start Postgres: `docker compose up -d`.
3. Load the file (these commands work the same in PowerShell, cmd and bash):
   ```bash
   docker compose cp demo-data/demo.sql postgres:/tmp/demo.sql
   docker compose exec postgres psql -U glassdesk -d glassdesk -v ON_ERROR_STOP=1 -q -f /tmp/demo.sql
   ```
   With a native Postgres 17 instead of Docker, create the `glassdesk` database first, then run:
   `psql -U postgres -d glassdesk -v ON_ERROR_STOP=1 -q -f demo-data/demo.sql`
4. Run `pnpm db:deploy`. It should say there are no pending migrations. If newer migrations exist, it applies them on top of the data.
5. Run the app: `pnpm dev`, or for recording, `pnpm build` and then `pnpm -r --parallel --filter "./apps/*" start`.
6. Sign in at http://localhost:3000 as `owner@example.com` with `Password123!`.

The `NOTICE: ... does not exist, skipping` lines while loading are normal.

Dates are real dates, so the reports read "this month" as the month you open them in. Open the app in December 2026 to see the same numbers, or use the date pickers.
