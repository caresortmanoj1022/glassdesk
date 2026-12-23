# Demo data

Demos are recorded on their own database, `glassdesk_demo`, built fresh from the seed. Nothing from automated tests or day-to-day trying out can end up in it:
- E2E tests run on `glassdesk_e2e` and refuse to run on any other database.
- Your everyday database (`glassdesk` in `.env`) is never touched by these commands.

All three databases live on the same Postgres server. The commands below only change the database name in `DATABASE_URL` for that one command; `.env` stays as it is.

## Build the demo database

```bash
pnpm install
cp .env.example .env        # first time only
docker compose up -d        # or a native Postgres on :5432
pnpm demo:db                # creates glassdesk_demo if needed, migrates it and loads the seed
```

Run `pnpm demo:db` again whenever you want a clean start, for example before each recording. It **wipes `glassdesk_demo`** and reseeds it. It doesn't touch the other databases.

## Run the app on it

- While preparing: `pnpm dev:demo`.
- For recording (faster, no dev overlay): `pnpm build`, then `pnpm start:demo`.

Sign in at http://localhost:3000. Every seed account uses the password `Password123!`:
- `owner@example.com`
- `manager.nisku@example.com` (PIN 9999)
- `tech1@example.com` (PIN 1111)
- `tech2@example.com` (PIN 2222)
- `ipad.nisku@example.com` (shared iPad)

## What the seed gives you

Dates are relative to the day you build it, so the calendar, Today and "this month" reports always look current.

- **Shops.** Nisku and Leduc are open Monday to Saturday. The calendar greys out Sundays and the hours outside opening times.
- **Jobs and calendar.** Jobs are spread over the past two and a half months and the next two weeks, with technicians assigned.
- **Invoices and payments.**
  - Retail and business invoices, some paid and some unpaid.
  - Several business accounts owe more than one invoice. Use one of them to show one cheque paying many invoices.
- **Stock.**
  - Opening stock and a supplier delivery about two weeks ago.
  - Parts used on jobs, and one transfer from Nisku to Leduc ("Leduc short for a fleet job").
  - No stock counts yet, so you can do one on camera.
  - Leduc's consumables are left low, so the low-stock list has something on it.
- **Ordering.** Two suppliers with their own part numbers. Nisku has an order placed and expected in two days, with one line linked to a scheduled job. Leduc has a draft order.

## Before you record

- Rebuild with `pnpm demo:db` if you rehearsed on it. Payments and stock movements can only be voided or reversed, not deleted, so a rehearsal leaves traces.
- Put the client's real business name, address and GST number in Settings first, so invoices and statements don't show placeholders.
- Close other heavy programs if the machine has 8 GB of RAM or less.

## Record a video automatically

`pnpm demo:record` drives a real browser through scripted scenes and saves one `.webm` video, plus 8 stills so you can check it without watching. The scenes are in `apps/web/demo/scenes.mjs`. Add one when a feature is finished.

```bash
pnpm demo:db && pnpm build && pnpm start:demo     # in one terminal
pnpm demo:record --list                            # scenes and their milestones
pnpm demo:record ordering activity                 # these scenes, in this order
pnpm demo:record --milestone 7                     # every scene of milestone 7
pnpm demo:record ordering --name 2026-12-22-ordering --out "$HOME/Videos/GlassDesk"
```

- The default name is `<today>-<scene ids>` or `<today>-milestone-N`. The default folder is `demo-videos/`, which git ignores, or `DEMO_VIDEO_DIR` if it is set.
- It refuses to run unless `/api/health` reports a database whose name contains "demo".
- Some scenes make changes before the camera starts. Rebuild with `pnpm demo:db` before recording again.
- Times are shown in Alberta time. Record during Alberta's working day so the times look normal.
- To send a video on WhatsApp, convert it to MP4 first, for example with Clipchamp.
