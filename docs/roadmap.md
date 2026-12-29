# Roadmap

Phases follow the brief's ten modules. Milestone numbers and weeks are from the client development plan (1 Dec 2026). Weeks are estimates and may change after the client answers the open questions.

| Phase | Module | Client milestone | Weeks | Status |
|---|---|---|---|---|
| 1 | Auth, locations, users, roles, app shell | 1 Foundation | 1–2 | Built, awaiting client demo |
| 2 | Customers and vehicles | 2 Customers & price list | 3 | Built, awaiting client demo |
| 3 | Service and parts catalogue | 2 Customers & price list | 3 | Built |
| 4 | Quotes and jobs | 3 Quotes & jobs | 4–5 | Built (photos on local disk) |
| 5 | Calendar | 4 Calendar | 6 | Built (real-iPad drag test pending) |
| 6 | Invoices and payments | 5 Invoices & payments | 7–8 | Built: invoices with PDF download, payments, statements (emailing invoices pending) |
| 7 | Inventory | 6 Stock | 9–10 | Built: ledger, adjustments, low stock, jobs use parts, stock counts, transfers (client wants stock in use later) |
| 8 | Purchasing | 7 Ordering | 11 | Built: suppliers, purchase orders linked to jobs, partial receiving into stock (Q7 still open) |
| 9 | QuickBooks Online sync | 8 QuickBooks | 12–13 | Built: connection (one company or one per shop), app keys entered in Settings, invoices, payments and supplier bills sent by a queue, account and tax code choice, sync log with retry. Left: trial on a real Intuit sandbox (keys come from the client) |
| 10 | Activity log UI, restore, CSV export, reports, data migration | 9 Data transfer & reports | 14 | Started: CSV export, reports (sales, unpaid, stock value), activity log with filters and CSV, deleted items screen, import tool for the old system's history (`pnpm import:legacy`); the real import waits for the client's export |
| — | Client testing, parallel run, go-live | 10 Launch | 15 | — |

## Phase 1: Auth, locations, users, roles
- pnpm monorepo, docker-compose (Postgres, Redis), `.env.example`
- Prisma schema for modules 1–6, plus the first migration
- Seed data: 2 locations, 5 users, 30 customers, 60 vehicles, 20 services, 100 jobs
- Session auth (argon2id, httpOnly cookie), login lockout, change password
- Shared-device mode with technician PIN unlock
- Locations CRUD with soft delete and restore (owner)
- Users CRUD, location membership, password reset, PIN (owner, and managers for technicians)
- Business settings and the audit log API
- Central location scoping (Prisma extension) and request context
- Web: login, app shell (top bar with tabs, bottom bar on phones), location switcher, settings screens, stub pages for later phases
- Tests: auth, location scoping, shared device; Playwright login flow

## Phase 2: Customers and vehicles
Retail and business customers (global), vehicles with VIN. Customer history and balance (the balance is completed in phase 6), search by name, phone or VIN. Soft delete and restore.

## Phase 3: Catalogue
Services and parts with codes and part numbers, price tiers with per-tier overrides, tax rates, invoice disclaimer text.

## Phase 4: Quotes and jobs
Job pipeline with status history, line items with per-line tax, vehicle, schedule fields, PO and GST number, notes, photos. Gap-free job numbers.

## Phase 5: Calendar
Day, week and month views per location. Drag to reschedule (audited). Drop-off flag, assigned technician.

## Phase 6: Invoices and payments
Invoice snapshot from the job, PDF, gap-free invoice numbers, void instead of delete. Manual payment methods. One payment allocated across many invoices, unallocated credit, monthly customer statements.

## Phase 7: Inventory
Glass parts by part number. Stock per location as an append-only ledger with unit cost (needed for the stock-value report). Adjustments, stock counts, low-stock alerts, transfers between locations. Completing a job consumes its parts.

## Phase 8: Purchasing
Suppliers, purchase orders, partial receiving into the stock ledger.

## Phase 9: QuickBooks Online (Canada)
BullMQ queue syncing customers, items, invoices, payments and bills, tagged by location. Sync log and retry. GlassDesk stays the source of truth for stock.

## Phase 10: Activity log, restore, export, reports, migration
Activity log UI, restore UI, CSV export. Reports: sales, unpaid invoices, stock value, by location. Import of about 1,850 historical jobs from CSV, keeping their numbers.

## Open client questions that affect later phases
- QuickBooks Online is confirmed (8 Dec 2026). Still open: one QuickBooks company with Location tracking, or one company per location (phase 9)
- Counter sales without a job (phase 6)
- Insurance claims (phase 6)
- SMS/email reminders (not yet in scope)
- Card payments in the app (phase 6)
- Mobile service address
- Two technicians per job
