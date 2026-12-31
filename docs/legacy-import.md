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

The owner can run it from the app: **Settings → Import old records**. Choose where the files come from (a Urable export, or our template; blank templates download from that screen), pick the files, press **Check files** (a trial run), read what it found, then press **Import**. The same checks and rules apply as for the command below, and it also runs only once.

Or as a command:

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

## Importing a Urable export

The client's old system is Urable. Its own export (Customers and Jobs, as CSV) can be imported as it is, with no renaming:

```bash
# Trial run, then the same with --commit.
pnpm import:legacy --urable --shop <shop code or name> --dir <folder> --as owner@<their domain>
```

The folder holds Urable's `customers.csv` and `jobs.csv`. The code is in `apps/api/src/legacy-import/urable.ts`: it turns the two files into the template above, then the normal import checks and saves them, so everything in "Running it" applies.

**These files hold real customer details. Keep them outside the repository and never commit them.**

How Urable's data is read (agreed with the client, 30 Dec 2026):

- **Shop.** Urable doesn't record one, so every job goes to the shop given with `--shop`. The owner can move a job to the right shop afterwards: "Move to another shop" on the job screen (working in "All locations"). Its open invoice moves too, with any payment made only for it.
- **Customers with the same name** are merged into one, kept under the older Urable record. A second phone number goes in "Other phone"; the other Urable ID is named in the customer's notes. Jobs of both come over to it.
- **One line per job.** Urable lists the services by name only, with one amount for the job. Each job gets one line: the service names as its description, the subtotal less any discount as its price, GST if Urable charged it. A discount larger than the work makes the line $0.00 (with a note on the run).
- **Status.** Completed with nothing due → Paid. Completed with an amount due → Invoiced, with an invoice under the job's number and a payment for what was already paid. Urable's "pending" payment status counts as still owing. Quote, Scheduled and Canceled map across.
- **Dates** are read month first ("12/29/26, 2:57 p.m."), in the shop's time zone.
- **Vehicle.** The first item in "Items" becomes the job's vehicle when it starts with a year ("2026 GMC Sierra 1500"), with the first VIN if it is a valid one. Other items, extra vehicles and VINs that aren't valid go in the job's note.
- **P.O.** comes from "P.O." or "P.O./S.N." in Custom Data. The shop's own GST number, which Urable prints in every job's Custom Data, is dropped. Other custom fields (insurance client, claim number, part number) go in the job's note.
- **Job note.** Urable's notes, then a "From Urable:" block with the title, custom fields, staff assigned, drop-off time, and any payment that doesn't match the job (tips, deposits on a booked job).
- **Card numbers** typed into any free-text field are removed, with their expiry date and security code, before anything is saved. A number counts as a card if it passes the card checksum, is grouped 4-4-4-4, or has an expiry date after it. The run says how many were removed.
