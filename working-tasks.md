# Working tasks

Today: 7 December 2026. Current milestone: **2, Customers and price list** (week 3 of the client plan).
Finished work is in [done-tasks.md](done-tasks.md). Everything still open is in [pending-tasks.md](pending-tasks.md).

## Done today
- [x] Customers API: list with paging, get, create, update, soft delete and restore, all audited
- [x] Search by name, company, email, phone (digits only, so `780 555` and `(780) 555-0101` both match), VIN and licence plate
- [x] Filter by retail or business
- [x] Vehicles under a customer: add, edit, remove, restore, all audited
- [x] VIN checks: 17 characters, no I, O or Q, and a warning when the VIN is already saved under another customer
- [x] Customer history: jobs and invoices, limited to the locations the user can see
- [x] Account figures per customer: jobs, invoiced, paid, balance owing (void invoices left out)
- [x] Billing settings on a customer: price level, payment terms, PO required, GST number, tax exempt
- [x] Web: customer list with search and filter, customer page, add and edit forms, vehicle forms
- [x] "Customers" in the menu no longer says "soon"
- [x] 13 new API tests (74 API tests in total)
- [x] 2 new browser tests for customers, on desktop and iPad
- [x] Calendar browser tests now run and pass (they were blocked by low memory before). Fixed two selectors in the test file.

## Left in milestone 2: price list
- [ ] Catalogue API: services and glass parts, part numbers, active or inactive
- [ ] Price levels with a price per level for each item
- [ ] Tax rates and disclaimers
- [ ] Web: price list screen and price level editor
- [ ] Permission for editing prices. Default is owner only until the client answers.
- [ ] Tests for the catalogue

## Needs an answer before it can be finished
- [ ] Who may change prices: owner only, or managers too?
- [ ] May technicians delete customers? Today anyone who can edit customers can also delete and restore them.
- [ ] Are customers shared between locations? Built as shared, so a fleet can use both shops. Each shop still sees only its own jobs and invoices.

## Checks run today
- [x] `pnpm lint`: clean
- [x] `pnpm typecheck`: clean
- [x] API tests: 74 passing
- [x] Browser tests: 16 passing (desktop and iPad)
