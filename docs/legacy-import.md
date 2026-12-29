# Import from the old system

A one-time import of the client's history (about 1,850 jobs) at switch-over. We run it as a command; there is no screen for it.

## What comes over

- **Customers** with their contact details, terms and "PO required".
- **Vehicles**, taken from the jobs. One vehicle per customer is matched by VIN, then plate, then year/make/model.
- **Jobs** with their **old numbers**, shop, status, dates, booking, PO number, lines, totals and a shop note. They are history: totals are rebuilt from the lines with tax per line, as for any job.
- **Balances still owing.** A job marked *Invoiced* gets an invoice for its total, with the old invoice number if given. Any part already paid becomes a payment ("Paid in the old system", method Other). The office collects the rest as usual, and it shows on statements and the unpaid report.
- Paid jobs get no invoice or payment records. Their totals are on the job.
- Afterwards the job and invoice counters continue after the highest old number, so numbers are never reused.
- Each imported customer, job, invoice and payment gets an activity log entry ("Brought over from the old system"), plus one entry for the import itself.
- Nothing is sent to QuickBooks.

## Files

A folder with three CSV files. Column names are matched without regard to capitals. Columns not listed are ignored. Samples are in [legacy-import-sample/](legacy-import-sample/).

Dates are `DD/MM/YYYY` (or `YYYY-MM-DD`), optionally followed by a time (`14:30` or `2:30 PM`) in the shop's time zone. Amounts are dollars (`$1,234.50`). Yes/No columns accept Yes, No, Y, N, True, False, 1 and 0.

**customers.csv**

| Column | Required | Notes |
|---|---|---|
| Ref | yes | The old system's customer id; jobs point to it. Also accepted: "Old system ref" (as in our own customer export). |
| Type | | Business or Retail. Empty: Business if there is a company name. |
| Company, First name, Last name | one of them | |
| Email, Phone, Other phone | | A malformed email is left out with a warning. |
| Address, Address line 2, City, Province, Postal code | | Province as AB or Alberta. |
| GST number, Payment terms (days), PO required, Tax exempt, Notes | | |

**jobs.csv**

| Column | Required | Notes |
|---|---|---|
| Job # | yes | Kept as the job number. Must not already be used here. |
| Shop | if more than one shop | Shop code (NIS) or name. |
| Customer ref | yes | A Ref from customers.csv. |
| Status | yes | Quote, Scheduled, In progress, Completed, Invoiced (still owing), Paid, Cancelled. |
| Created | yes | |
| Booked start, Booked end | | Both or neither. *Scheduled* without them is imported as a quote. |
| Completed | | Defaults to Created for completed, invoiced and paid jobs. |
| Year, Make, Model, Trim, VIN, Plate, Colour | | An invalid VIN is kept in the vehicle's notes. |
| PO number, Customer GST number, Notes | | Notes become a shop note on the job. |
| Invoice #, Invoice date, Amount paid, Paid date | | Only for *Invoiced* jobs. Invoice date defaults to the completed date. |
| Total | | Optional check: a warning if the lines add up to something else. |

**job-lines.csv** (optional; jobs without lines come over with a $0 total)

| Column | Required | Notes |
|---|---|---|
| Job # | yes | |
| Description | yes | |
| Type | | Part or Service (default Service). |
| Code, Quantity (default 1), Unit price, Taxable (default Yes), GST % (default 5) | | |

When the client's real export arrives, map its columns to these. Either rename the headers, or add the new names as aliases in `apps/api/src/legacy-import/legacy-import.ts`.

## Running it

```bash
# Trial run: reads and checks everything, writes it inside a transaction, then rolls back.
pnpm import:legacy --dir <folder> --as owner@<their domain>

# The real import, once the trial run shows no errors.
pnpm import:legacy --dir <folder> --as owner@<their domain> --commit
```

- It runs against `DATABASE_URL` from `.env`. For another database use `node scripts/with-db.mjs <db> -- pnpm import:legacy …`. The first line it prints names the database.
- **Errors** (a missing customer, an unknown shop or status, a bad date, a number already used) stop the whole import, and nothing is saved. Each error names the file and row.
- **Warnings** say what was fixed or left out, and the import goes ahead.
- It is all or nothing, in one transaction, and refuses to run a second time for the same customers.
- Run it on the production database before the shop starts making new jobs there, so the old numbers are still free. Take a backup first.
