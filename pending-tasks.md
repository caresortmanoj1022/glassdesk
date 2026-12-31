# Pending tasks

Last updated: 10 December 2026. Finished work is in [done-tasks.md](done-tasks.md). Today's work is in [working-tasks.md](working-tasks.md).

## Do now: follow-ups from milestone 1
- [ ] Update Node.js on this PC to 24.22.1 or later (Alberta's new all-year UTC-6). Until then the app shows local times an hour out; `/health` says `clock: "out-of-date"`.
- [ ] Run `pnpm dev` end to end. Only the built app (`nest build` and `next start`) was tested.
- [ ] Check the "too many attempts" message in a browser (added after the last e2e run).
- [ ] Change the local PostgreSQL superuser password (it is `postgres`) and the `glassdesk` role password before the machine is used for anything real.
- [x] Redis 6.2+ for BullMQ: Memurai Developer (Redis 7.2) runs as a Windows service on :6379; the old Redis 3.0 service is disabled.
- [ ] Decide whether `.vscode/` should be committed or added to `.gitignore`.
- [x] Web unit tests (Vitest, jsdom): location switcher, receive-payment dialog, customer form, count sheet (`pnpm --filter @glassdesk/web test`, part of `pnpm test`).
- [x] Separate databases: e2e tests on `glassdesk_e2e` (they refuse any other), demos on a fresh `glassdesk_demo` (`pnpm demo:db`). The old `demo-data/demo.sql` with test leftovers is removed.
- [ ] Deploy a test link for the milestone 1 demo (hosting not chosen yet).
- [ ] Milestone 1 demo for the client, then collect feedback.

## Waiting on the client
Answers to section 7 of the development plan:
- [x] Q1 QuickBooks Online or Desktop. Answered 8 Dec 2026: QuickBooks Online, through its API, "location wise".
- [ ] Q1b What "location wise" means in QuickBooks: one company file with Location tracking (needs QBO Plus or Advanced), or a separate company file per location. No longer blocking: both are built and the owner picks one in Settings → QuickBooks (23 Dec 2026). Still ask which they use.
- [ ] Q3 Payment methods, and whether they want card payments inside the app.
- [ ] Q4 / Q5 How many locations, when the next one opens, and whether glass moves between them.
- [x] Q6 (part) Stock today: not tracked. The Urable recording (docs/Urable.mp4, not in git) shows an empty Inventory; part numbers live in job notes ("DW2273 Canam") or job titles. Answered 17 Dec 2026: they want stock tracking in the future.
- [ ] Q7 How they order glass, and from which suppliers (needed for milestone 7).
- [ ] Q8 Over-the-counter glass sales. Decides whether an invoice can exist without a job.
- [ ] Q9 / Q10 Statements, payment terms, and any other fields needed on dealer invoices.
- [x] Q11 Insurance jobs: answered 17 Dec 2026, yes, they do insurance jobs (TD Insurance is a payer in the Urable recording). This was out of scope in the plan; it changes invoices and payments.
- [ ] Q11b How insurance jobs are billed (see "Insurance jobs" below) before anything is built.
- [ ] Q12 Text or email reminders. Not in the 15-week plan.
- [ ] Q13 One login per technician, or one shared iPad login. The PIN switching is built; confirm it.
- [ ] Q14 / Q15 Subscription renewal date and go-live deadline.

Questions to add for the client:
- [ ] Mobile service at customers' homes or sites (needs a service address on jobs)
- [ ] Two technicians on one job
- [ ] Tax-exempt customers
- [ ] Invoice number prefix, and keeping the old job and invoice numbers
- [ ] Refunds, credit notes, discounts, deposits

Material from the client:
- [ ] Screen recording: one job from quote to payment, plus the Customers, Inventory and Orders screens
- [ ] Data export (customers, jobs, payments)
- [ ] Logo and a sample invoice they like
- [ ] QuickBooks test company access (milestone 8)

## Milestone 2: Customers and price list (week 3), built
- [x] Customers API: list with search (name, phone, VIN), get, create, update, soft delete and restore, audit
- [x] Vehicles API under a customer, with VIN checks
- [x] Customer history (jobs and invoices, location-scoped) and balance owing
- [x] Web: customer list and detail, customer and vehicle forms
- [x] Tests: CRUD, search, scoping of customer history
- [x] Catalogue API: services and parts, part numbers, price levels with per-level prices, tax rates, disclaimers
- [x] Web: Price list screen (services and parts, price levels, tax and disclaimers)
- [x] Tests for the catalogue (API and Playwright)
- [ ] Client to confirm: only the owner changes prices (built that way), and whether technicians may delete customers (today they can)

## Milestone 3: Quotes and jobs (weeks 4–5), mostly built
- [x] Job create and edit with lines; per-line tax snapshot; gap-free job numbers
- [x] Status pipeline with allowed transitions and status history (invoiced and paid are set by milestone 5)
- [x] PO number and customer GST number; jobs show "PO missing" for customers who need one
- [x] Shop notes
- [x] Photos on jobs (stored on local disk for now; move to cloud storage when the app is hosted)
- [x] Shop-floor view for the iPad: the Today screen shows the day's jobs as large cards with Start and Complete buttons, "My jobs" first for technicians
- [x] Tests: transitions, totals, numbering under concurrent requests (API), job flow (Playwright)
- [ ] Client to confirm: block invoicing without a PO number (planned for milestone 5), or block earlier?
- [ ] Client to confirm: may technicians cancel jobs and reopen completed ones (today anyone with job access can)

## Milestone 4: Calendar (week 6), built early
- [x] Day, week and month views per location, in the location's timezone
- [x] Drag to reschedule (audited), drop-off flag, assigned technician
- [x] Run the calendar Playwright tests (`e2e/calendar.spec.ts`): passing on desktop and iPad
- [ ] Try drag and drop on a real iPad (long-press, then drag).
- [x] Book a new job by tapping an empty slot (Day and Week views; Month opens the day)
- [ ] Decide whether technicians may reschedule (today anyone with `jobs.write` can, technicians included)
- [x] Bookings outside a shop's opening hours are blocked (calendar taps and drags, the job form and the API). Older bookings outside the hours stay and can still be edited.
- [ ] Client to confirm the real opening hours and open days for each shop (demo data says Monday to Saturday, 8:30 AM to 5:00 PM)

## Milestone 5: Invoices and payments (weeks 7–8)
- [x] Create an invoice from a completed job as a snapshot, with gap-free invoice numbers and void (with a reason) instead of delete
- [x] Invoices list (unpaid, overdue, paid, void) and a printable invoice with GST number, PO number, vehicle and disclaimers; "Print or save PDF" uses the browser
- [x] Invoicing is blocked when the customer needs a PO number and the job has none
- [x] PDF file made by the server: "Download PDF" on the invoice page (Letter size, logo, GST numbers, PO, vehicle, disclaimers, VOID stamp, page numbers)
- [ ] Email invoices to customers with the PDF attached (needs an email provider and the sending address from the client)
- [x] Manual payments (cash, debit, credit card, cheque, e-transfer, other); one payment applied across many invoices, oldest first; leftover kept as credit and applied later; void a payment with a reason
- [x] Monthly customer statements: opening balance, the month's invoices and payments, closing balance, unpaid invoices with aging (current, 1–30, 31–60, 61–90, 90+ days), unused credit; printable
- [ ] Client to confirm the statement layout (Q9) and whether statements should be emailed from the app
- [x] Monthly statements page (Invoices → Monthly statements): every business account owing money or in credit for the month, with "Print all" printing one statement per page
- [ ] Client to confirm cross-location payments (built as: only users who see all locations, i.e. the owner)

## Milestone 6: Stock (weeks 9–10)
- [x] Append-only stock movement ledger with value at average cost (database refuses edits and deletes)
- [x] Stock page: on hand and value per location, low-stock filter, each part's history
- [x] Adjustments with a reason (received, opening stock, returned unused, damaged, returned to supplier, correction); received stock records its cost
- [x] Low-stock level per part and location
- [x] Completing a job uses up the parts on it; reopening the job puts them back
- [x] Transfers between locations: several parts in one transfer, out and in in one step at the sending location's cost, numbered, never edited (undo = transfer back); needs "All locations" view; refuses to send more than is on hand
- [x] Stock counts: start a count per location, enter shelf quantities (saved part by part, iPad friendly), post the differences to the ledger; uncounted parts are left alone; one open count per location; cancel keeps the record
- [ ] Client to confirm: a transfer is one step (no "in transit"), and only someone who sees both locations (the owner) can make one
- [ ] Client to confirm: only managers and the owner enter and post counts (technicians can view); stock found with no cost history is valued at the last known cost, or $0 for a part never received
- [x] Printable count sheet (Print count sheet on an open count): parts and blank boxes, without the system's numbers; prints what the list shows, so "Not counted" prints only what is left
- [ ] Client to confirm: average cost for stock value; jobs may be completed with no stock (level goes below zero and shows as low); technicians see stock but cannot adjust it
- [ ] Opening stock count (today, part numbers only exist as free text in job notes)

## Milestone 7: Ordering (week 11)
- [x] Suppliers (contact, our account number, notes; soft delete and restore; can't delete one with open orders)
- [x] Purchase orders per location, numbered: draft → placed → part received → received, or cancelled; a part-received order can be closed short with a reason
- [x] Order lines: tracked parts only, quantity, cost before GST, the supplier's part number (remembered for the next order) and an optional job
- [x] Receiving: several deliveries per order, never more than is still to come, cost can differ from the order; goes into the stock ledger at that cost and shows as "Order #N" in the part history
- [x] Job page: parts on order for the job (no costs, technicians see it too) and an Order parts button
- [ ] Q7: how they order glass and from which suppliers (built without the answer; adjust once known)
- [ ] Client to confirm: only managers and the owner order and receive (technicians see parts on order on the job only); a delivery can't be undone (use a "returned to supplier" adjustment)
- [ ] Printable or emailed PO, and ordering from the low-stock list (not built; only if they want it)

## Milestone 8: QuickBooks (weeks 12–13)
- [x] QuickBooks Online Canada connection (OAuth): owner chooses one company for all shops (each shop tagged with a QuickBooks Location) or one company per shop; tokens encrypted, refreshed, "connect again" when Intuit refuses them; disconnect revokes
- [x] App keys entered by the owner in Settings → QuickBooks (Client ID, Client Secret stored encrypted, sandbox or production, redirect URI to copy); keys in .env win and lock the page; the server still needs QUICKBOOKS_TOKEN_KEY
- [ ] Intuit developer app with a Canadian sandbox company, and its keys entered in Settings → QuickBooks, to try a real connection
- [x] BullMQ sync of invoices and payments (with the customers and items they need), tagged by location: sent a few seconds after saving; voids follow; payments wait for their invoices; re-sent when applied to more invoices
- [x] Owner settings: walk-ins as their own QuickBooks customers or grouped under "Walk-in customers"; "send from" date (set on first connect)
- [x] Sync log on Settings → QuickBooks: waiting / failed counts, QuickBooks' own error text, "Try again"; existing QuickBooks customers and items with the same name are linked, not copied; warning when QuickBooks' total differs
- [x] Supplier bills: each delivery received on a purchase order becomes one QuickBooks bill from that supplier (vendor created or linked), at the order's costs plus the shop's GST, tagged with the shop, bill no. "PO12-2"; account picked automatically (cost of goods sold) and changeable on the accounts card (decided 28 Dec 2026)
- [ ] Client to confirm: GST added to every bill (a supplier that charges none would need its bill fixed in QuickBooks), and one bill per delivery
- [x] Choose the income account and tax codes by hand: Settings → QuickBooks, one card per connected company; picked automatically (a "Sales" account, tax codes by name) until the owner saves; applies to what is sent from then on
- [ ] Try it against a real Intuit sandbox company

## Milestone 9: Data transfer and reports (week 14)
- [x] Import tool built (29 Dec 2026): `pnpm import:legacy`, trial run first, see docs/legacy-import.md. Customers, vehicles, jobs with their old numbers, and balances still owing as invoices
- [ ] Map the client's real export to the template, trial-run it, then import at switch-over (keeping their numbers)
- [ ] Pull part numbers out of free-text job notes
- [x] Reports: sales (by invoice date), unpaid invoices (aged by days past due), stock value (at average cost), by location
- [x] CSV export of customers, jobs and payments (Reports page; owner and managers; jobs and payments follow the location menu and an optional date range)
- [x] Activity log: filter by person (including who unlocked the iPad), kind of record, action and dates; readable labels ("Job #1042", "Note on job #12") linking to the record; what changed on each edit; older entries page by page; CSV download (up to 10,000 rows); "Every change" link on jobs, "Activity" on customers
- [x] Deleted items screen (Settings): customers, vehicles, jobs, job notes and photos, price list items, price levels, disclaimers, suppliers, staff and locations, with who deleted them; restore in one tap; shows only what the person may restore at the locations they view
- [x] Restore for deleted job notes and photos (they had no restore before)
- [ ] Client to confirm: managers and the owner see the activity log and deleted items; technicians do not

## Milestone 10: Launch (week 15)
- [ ] Client testing and fixes
- [ ] Production hosting, backups, HTTPS (`COOKIE_SECURE=true`), monitoring
- [ ] On the server: Node.js 24.22.1 or later, and `/health` shows `clock: "ok"`
- [ ] Run both systems side by side for a few days, check totals with the client, switch the old system off

## Known limits to keep in mind
- Raw SQL (`$queryRaw`) is not location-scoped. It is used only for sequences, health, row locks and counting a user's locations, none of which return another location's data.
- One-to-one relations to a location-scoped table can't be filtered when included; the parent record is filtered instead.
- The login rate limit is per IP, so the whole shop may share one IP. 10 per minute is fine for normal use; raise `LOGIN_RATE_LIMIT` if needed.

## Insurance jobs (new scope, 17 Dec 2026), waiting on details
- [ ] Who pays: the insurer pays everything, or the customer pays a deductible and the insurer the rest?
- [ ] Does the insurer get its own invoice, or one invoice showing both shares?
- [ ] What must be recorded: insurer, claim number, policy number, adjuster, date of loss, deductible amount?
- [ ] Does a claims company or portal sit between them and the insurer, and must invoices follow its format?
- [ ] How the insurer pays (cheque, EFT), one claim at a time or many together, and what happens when it pays less than invoiced
- [ ] Impact on the 15-week plan and price to be agreed with the client
