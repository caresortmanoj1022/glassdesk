import type { Permission } from '../permissions';

/**
 * The in-app help assistant's answers. Written from the user guide, in the app's own words.
 * Each answer names the buttons exactly as the screens show them.
 */
export interface HelpArticle {
  id: string;
  /** The question this answers, as staff would ask it. Shown as the answer's heading. */
  title: string;
  /** Other ways people ask the same thing. Matched like the title. */
  questions: string[];
  /** Extra words that should find this answer (screen names, things on the screen). */
  keywords: string[];
  /** One to three sentences: the answer itself. */
  answer: string;
  /** Numbered steps, when there are any. */
  steps?: string[];
  /** The screen to open, when there is one. */
  link?: { href: string; label: string };
  /** Hidden from people without this permission. */
  permission?: Permission;
}

export const HELP_ARTICLES: HelpArticle[] = [
  // Getting started
  {
    id: 'change-password',
    title: 'How do I change my password?',
    questions: ['reset my password', 'new password', 'forgot password'],
    keywords: ['password', 'account', 'sign in'],
    answer:
      'Open the menu under your name at the top right and choose Change password. Enter your current password and the new one. Other devices you are signed in on are signed out. If you have forgotten your password, ask the owner or your manager to set a temporary one under Settings → Users.',
    link: { href: '/account', label: 'Change password' },
  },
  {
    id: 'sign-out',
    title: 'How do I sign out?',
    questions: ['log out', 'logout'],
    keywords: ['sign out', 'menu'],
    answer: 'Open the menu under your name at the top right and choose Sign out.',
  },
  {
    id: 'sign-in-paused',
    title: 'Why can’t I sign in?',
    questions: ['sign in not working', 'login blocked', 'account locked', 'wrong password'],
    keywords: ['sign in', 'locked', 'password'],
    answer:
      'After several wrong passwords in a row, sign-in pauses for a few minutes to keep the account safe. Wait a few minutes and try again. If you have forgotten your password, ask the owner or your manager to set a temporary one.',
  },
  {
    id: 'switch-shop',
    title: 'How do I switch between shops?',
    questions: ['see both shops', 'change location', 'all locations', 'pick a shop', 'Nisku or Leduc'],
    keywords: ['shop menu', 'location', 'Nisku', 'Leduc', 'all locations'],
    answer:
      'Use the shop menu at the top left. Jobs, the calendar, stock and reports show the shop picked there. Staff who work at one shop only see that shop. The owner can pick All locations to see both shops together.',
  },
  {
    id: 'ipad-unlock',
    title: 'How do I use the shop iPad?',
    questions: ['unlock the iPad', 'iPad PIN', 'who’s working', 'iPad locked', 'shared device'],
    keywords: ['iPad', 'PIN', 'lock', 'unlock', 'who’s working'],
    answer:
      'The iPad stays signed in as the shop’s iPad. Tap your name under Who’s working? and enter your PIN; everything you do is then recorded under your name. Tap Lock at the top when you step away. It also locks itself after 15 minutes without use.',
  },
  {
    id: 'roles',
    title: 'Why can’t I see invoices or reports?',
    questions: ['what can technicians see', 'roles and permissions', 'missing screen', 'what can a manager do'],
    keywords: ['role', 'owner', 'manager', 'technician', 'permission', 'access'],
    answer:
      'What you see depends on your role. The owner sees everything at every shop. Managers run their shop: customers, jobs, calendar, invoices, payments, stock, ordering and reports. Technicians see customers, jobs, the calendar and stock, but not invoices, payments or reports.',
  },

  // Customers
  {
    id: 'find-customer',
    title: 'How do I find a customer?',
    questions: ['look up a customer', 'search customer by phone', 'customer by plate or VIN'],
    keywords: ['customers', 'phone', 'VIN', 'plate', 'name'],
    answer:
      'Open Customers and type a name, phone number, VIN or licence plate. The search box at the top of every screen finds customers too.',
    link: { href: '/customers', label: 'Open Customers' },
    permission: 'customers.read',
  },
  {
    id: 'add-customer',
    title: 'How do I add a new customer?',
    questions: ['create a customer', 'new walk-in customer', 'add a business customer', 'add dealership or fleet'],
    keywords: ['add customer', 'retail', 'business', 'walk-in', 'dealership', 'fleet', 'insurance'],
    answer:
      'Open Customers and press Add customer. Choose Retail for walk-ins (first and last name) or Business for dealerships, fleets and insurance companies (company name). You can also add a customer while creating a job.',
    link: { href: '/customers', label: 'Open Customers' },
    permission: 'customers.write',
  },
  {
    id: 'business-account',
    title: 'How do I set payment terms or a PO requirement for a business customer?',
    questions: ['payment terms', 'net 30', 'require PO number', 'dealer price for a customer', 'tax exempt customer', 'customer GST number'],
    keywords: ['payment terms', 'PO number required', 'price level', 'tax exempt', 'GST number', 'business account'],
    answer:
      'Edit the business customer. Payment terms set the due date on their invoices. PO number required on every invoice makes the job warn you until a PO is added. Price level gives them a different price list, such as dealer prices. Tax exempt stops GST on their jobs; note the reason.',
    link: { href: '/customers', label: 'Open Customers' },
    permission: 'customers.write',
  },
  {
    id: 'vehicles',
    title: 'How do I add a vehicle to a customer?',
    questions: ['add a car', 'customer has two vehicles', 'change VIN or plate'],
    keywords: ['vehicle', 'year', 'make', 'model', 'VIN', 'plate', 'colour'],
    answer:
      'Open the customer and add the vehicle with its year, make, model, trim, VIN, licence plate and colour. A customer can have several vehicles. Pick the vehicle on the job and it appears on the invoice.',
    link: { href: '/customers', label: 'Open Customers' },
    permission: 'customers.write',
  },
  {
    id: 'customer-balance',
    title: 'How much does a customer owe?',
    questions: ['customer balance', 'what is owing', 'credit on account'],
    keywords: ['balance', 'owing', 'credit', 'invoiced', 'paid'],
    answer:
      'Open the customer. Their screen shows three totals: invoiced, paid, and the balance still owing, plus any credit on account. The Unpaid invoices report lists everyone who owes money.',
    link: { href: '/customers', label: 'Open Customers' },
    permission: 'invoices.read',
  },

  // Jobs
  {
    id: 'create-job',
    title: 'How do I create a job or a quote?',
    questions: ['new job', 'make a quote', 'start a quote', 'add a job for a customer'],
    keywords: ['new job', 'quote', 'create job', 'lines', 'price list'],
    answer: 'Press New job on the Jobs screen.',
    steps: [
      'Find the customer by name, phone, VIN or plate, or add a new one. Pick the vehicle.',
      'Add the work: search the price list for services and parts, or type your own line. Set the quantity and price; GST is worked out on each line.',
      'If it is booked, add the date, start and end time, the technician, and Drop-off if the customer leaves the vehicle.',
      'Add the PO number and the customer’s GST number if they have one.',
      'Press Create job. It starts as a quote, or as scheduled when it has a booking.',
    ],
    link: { href: '/jobs/new', label: 'New job' },
    permission: 'jobs.write',
  },
  {
    id: 'job-steps',
    title: 'What are the steps of a job?',
    questions: ['job status', 'quote to paid', 'how does a job move', 'start work', 'complete a job', 'mark scheduled'],
    keywords: ['quote', 'scheduled', 'in progress', 'completed', 'invoiced', 'paid', 'status', 'workflow'],
    answer:
      'A job goes Quote → Scheduled → In progress → Completed → Invoiced → Paid. The buttons at the top of the job move it on: Mark scheduled, Start work, Complete job, then Create invoice. A walk-in can go straight from Quote to Start work. Back to quote, Back to scheduled and Reopen step back.',
    link: { href: '/jobs', label: 'Open Jobs' },
    permission: 'jobs.read',
  },
  {
    id: 'edit-job',
    title: 'How do I change a job’s work or prices?',
    questions: ['edit a job', 'change price on a job', 'fix a job', 'job is locked'],
    keywords: ['edit', 'locked', 'lines', 'price'],
    answer:
      'Press Edit on the job. The work, prices and customer can be changed until the job is completed. Once the invoice is created the job is locked; to change it, void the invoice first, correct the job and invoice it again.',
    permission: 'jobs.write',
  },
  {
    id: 'cancel-job',
    title: 'How do I cancel or delete a job?',
    questions: ['cancel a job', 'delete a quote', 'remove a job', 'customer cancelled'],
    keywords: ['cancel job', 'delete', 'cancelled', 'reason'],
    answer:
      'Cancel job asks for a reason and keeps the job on record; Reopen as quote brings it back. Only quotes and cancelled jobs can be deleted, and a deleted job can be restored from Settings → Deleted items.',
    permission: 'jobs.write',
  },
  {
    id: 'move-job',
    title: 'How do I move a job to the other shop?',
    questions: ['job booked at the wrong shop', 'transfer a job to Leduc', 'change a job’s location'],
    keywords: ['move to another shop', 'wrong shop', 'location', 'owner'],
    answer:
      'Only the owner can do this. Pick All locations in the shop menu, open the job and press Move to another shop. Choose the shop and give a reason. Its open invoice moves too, with any payment made only for it. It can’t move if parts were already taken from the old shop’s stock, or if the invoice is already in QuickBooks.',
    permission: 'jobs.move',
  },
  {
    id: 'job-notes-photos',
    title: 'How do I add notes or photos to a job?',
    questions: ['take a photo', 'before and after pictures', 'shop notes', 'note for the customer'],
    keywords: ['photos', 'shop notes', 'notes for the customer', 'camera', 'damage', 'VIN plate'],
    answer:
      'Open the job. Shop notes are seen only by staff, with who wrote each one and when. Photos take before and after shots, damage or the VIN plate with the iPad or phone camera. Notes for the customer (set when editing the job) print on the quote and invoice.',
    permission: 'jobs.write',
  },
  {
    id: 'job-history',
    title: 'Who changed this job?',
    questions: ['job history', 'who moved the job', 'when was it completed'],
    keywords: ['history', 'every change', 'activity'],
    answer:
      'Open the job and look at History: every step it took, who moved it and when. Every change opens its full activity. The owner and managers can see all changes under Settings → Activity log.',
    permission: 'jobs.read',
  },
  {
    id: 'today',
    title: 'Where do I see today’s jobs?',
    questions: ['jobs for today', 'my jobs', 'shop floor screen', 'tomorrow’s jobs'],
    keywords: ['today', 'my jobs', 'everyone', 'cards'],
    answer:
      'Open Today. It shows the day’s booked jobs at your shop as big cards with Start work and Complete job buttons. Switch between My jobs and Everyone, and step to the day before or after.',
    link: { href: '/today', label: 'Open Today' },
    permission: 'jobs.read',
  },

  // Calendar
  {
    id: 'book-job',
    title: 'How do I book a job on the calendar?',
    questions: ['schedule a job', 'make an appointment', 'book a time slot', 'booking'],
    keywords: ['calendar', 'book', 'time slot', 'drag', 'schedule'],
    answer:
      'Open Calendar and drag across an empty time slot; a new job opens with that date and time filled in. You can also book from the job itself under Schedule. Bookings must fall inside the shop’s opening hours.',
    link: { href: '/calendar', label: 'Open Calendar' },
    permission: 'jobs.write',
  },
  {
    id: 'move-booking',
    title: 'How do I move a booking to another time?',
    questions: ['reschedule a job', 'change appointment time', 'change technician on a booking'],
    keywords: ['calendar', 'drag', 'reschedule', 'technician', 'drop-off'],
    answer:
      'Drag the booking to the new time, or tap it and change the date, start, end, technician or drop-off. Every move is recorded in the job’s history. A completed job’s time can’t be changed.',
    link: { href: '/calendar', label: 'Open Calendar' },
    permission: 'jobs.write',
  },
  {
    id: 'opening-hours',
    title: 'Why can’t I book at this time?',
    questions: ['opening hours', 'shop hours', 'booking outside hours', 'closed on Sunday'],
    keywords: ['opening hours', 'days', 'locations', 'time zone'],
    answer:
      'Bookings only fit inside the shop’s opening hours. The owner sets the days and hours for each shop under Settings → Locations. All times are Alberta time.',
    link: { href: '/settings/locations', label: 'Open Locations' },
    permission: 'jobs.read',
  },

  // Invoices and payments
  {
    id: 'create-invoice',
    title: 'How do I create an invoice?',
    questions: ['invoice a job', 'bill the customer', 'make an invoice'],
    keywords: ['create invoice', 'completed', 'due date'],
    answer:
      'Open the completed job and press Create invoice, then confirm. The invoice copies the job’s work, vehicle, PO number and GST numbers, and its due date follows the customer’s payment terms. From then on its lines, prices and GST never change.',
    permission: 'invoices.write',
  },
  {
    id: 'print-invoice',
    title: 'How do I print or email an invoice?',
    questions: ['invoice PDF', 'send invoice to customer', 'download invoice'],
    keywords: ['download PDF', 'print', 'copy'],
    answer: 'Open the invoice and press Download PDF or Print to give the customer a copy.',
    link: { href: '/invoices', label: 'Open Invoices' },
    permission: 'invoices.read',
  },
  {
    id: 'void-invoice',
    title: 'How do I fix or void a wrong invoice?',
    questions: ['cancel an invoice', 'delete an invoice', 'invoice is wrong', 'correct an invoice'],
    keywords: ['void', 'reason', 'reinvoice'],
    answer:
      'Invoices are never deleted. Open the invoice and press Void with a reason; it stays on record marked void. Then correct the job and invoice it again. If payments are on it, void those payments first.',
    permission: 'invoices.write',
  },
  {
    id: 'record-payment',
    title: 'How do I record a payment?',
    questions: ['customer paid', 'take payment', 'mark invoice paid', 'cash or card payment', 'e-transfer received'],
    keywords: ['record payment', 'cash', 'debit', 'credit card', 'cheque', 'e-transfer', 'reference'],
    answer:
      'Open the invoice and press Record payment. Choose the method (Cash, Debit, Credit card, Cheque, E-transfer or Other), the amount and the date received. Put a cheque number or e-transfer reference in Reference.',
    link: { href: '/invoices', label: 'Open Invoices' },
    permission: 'payments.write',
  },
  {
    id: 'payment-many-invoices',
    title: 'A business paid several invoices with one cheque. How do I record it?',
    questions: ['one payment for many invoices', 'customer paid several invoices at once', 'split a payment', 'apply credit', 'overpaid', 'leftover money'],
    keywords: ['receive payment', 'apply credit', 'credit on account', 'cheque', 'business', 'many', 'multiple', 'two', 'three', 'all'],
    answer:
      'Open the customer and press Receive payment. All their unpaid invoices are listed; enter how much goes to each. Anything left over is kept as credit on the account and can be used later with Apply credit.',
    link: { href: '/customers', label: 'Open Customers' },
    permission: 'payments.write',
  },
  {
    id: 'void-payment',
    title: 'I recorded a payment by mistake. How do I undo it?',
    questions: ['delete a payment', 'wrong payment amount', 'cancel a payment'],
    keywords: ['void payment', 'reason', 'mistake'],
    answer:
      'Payments are never deleted. Press Void payment and give a reason; the invoice goes back to owing. Then record the right payment.',
    permission: 'payments.write',
  },
  {
    id: 'overdue',
    title: 'Which invoices are unpaid or overdue?',
    questions: ['who owes money', 'late invoices', 'outstanding invoices', 'find an invoice by PO'],
    keywords: ['unpaid', 'overdue', 'paid', 'void', 'all', 'filter', 'PO number'],
    answer:
      'Open Invoices and filter by Unpaid, Overdue, Paid, Void or All; you can search by number, customer or PO number. An invoice is overdue once its due date has passed with money still owing. Reports → Unpaid invoices shows who owes what and how late it is.',
    link: { href: '/invoices', label: 'Open Invoices' },
    permission: 'invoices.read',
  },
  {
    id: 'statements',
    title: 'How do I make a monthly statement?',
    questions: ['customer statement', 'statement for a dealership', 'month end statements'],
    keywords: ['statement', 'monthly statements', 'business', 'balance carried forward'],
    answer:
      'For one business customer, open them and press Statement, then pick the month; print it or save it as a PDF from the browser. For every business customer at once, press Monthly statements on the Invoices screen.',
    link: { href: '/invoices/statements', label: 'Monthly statements' },
    permission: 'invoices.read',
  },

  // Price list, stock and ordering
  {
    id: 'change-prices',
    title: 'How do I change a price on the price list?',
    questions: ['update prices', 'add a service', 'add a part to the price list', 'dealer price level'],
    keywords: ['price list', 'price level', 'code', 'owner'],
    answer:
      'Only the owner can change prices. Open Price list to add or edit services and parts, with their code and price before GST. Price levels give business customers a different price list, such as dealer prices.',
    link: { href: '/price-list', label: 'Open Price list' },
    permission: 'catalog.manage',
  },
  {
    id: 'gst',
    title: 'How is GST worked out?',
    questions: ['no GST on an item', 'tax rate', 'GST exempt part', 'invoice disclaimer'],
    keywords: ['GST', 'tax', 'charge GST', 'disclaimer', 'warranty'],
    answer:
      'GST (5%) is worked out on each line and kept on the invoice, so an old invoice never changes when a rate changes. On the price list, turn off Charge GST for an item that isn’t taxed. The invoice disclaimer (such as warranty terms) is set there too.',
    link: { href: '/price-list', label: 'Open Price list' },
    permission: 'catalog.read',
  },
  {
    id: 'stock-levels',
    title: 'How do I see what parts are in stock?',
    questions: ['stock on the shelf', 'how many do we have', 'track stock for a part', 'inventory'],
    keywords: ['stock', 'shelf', 'track stock for this part', 'movements'],
    answer:
      'Open Stock to see the parts each shop tracks. Every change is a recorded movement, so you can see where a count came from. To track a part, turn on Track stock for this part on the price list.',
    link: { href: '/stock', label: 'Open Stock' },
    permission: 'stock.read',
  },
  {
    id: 'adjust-stock',
    title: 'How do I correct a stock number?',
    questions: ['broken part', 'lost part', 'stock is wrong', 'found extra parts'],
    keywords: ['adjust stock', 'reason', 'broken', 'lost'],
    answer:
      'Stock is never typed over. Open the part under Stock and use Adjust stock for parts found, broken or lost, with a reason. To check the whole shelf, start a count instead.',
    link: { href: '/stock', label: 'Open Stock' },
    permission: 'stock.write',
  },
  {
    id: 'stock-count',
    title: 'How do I do a stock count?',
    questions: ['count the shelf', 'stocktake', 'inventory count'],
    keywords: ['start a count', 'post count', 'difference'],
    answer:
      'Under Stock, choose Start a count and count the shelf. The app shows the difference from what it expected, and Post count corrects the stock.',
    link: { href: '/stock/counts', label: 'Open counts' },
    permission: 'stock.write',
  },
  {
    id: 'stock-transfer',
    title: 'How do I send parts to the other shop?',
    questions: ['move stock to Leduc', 'transfer parts between shops'],
    keywords: ['move stock', 'transfer', 'other shop'],
    answer: 'Under Stock, use Move stock to send parts from one shop to the other.',
    link: { href: '/stock/transfers', label: 'Open transfers' },
    permission: 'stock.write',
  },
  {
    id: 'low-stock',
    title: 'How do I know when to reorder a part?',
    questions: ['low stock', 'running out', 'reorder level'],
    keywords: ['low-stock level', 'flag', 'reorder'],
    answer:
      'Each part has a Low-stock level. When the shelf falls to it, the part is flagged so you can reorder in time.',
    link: { href: '/stock', label: 'Open Stock' },
    permission: 'stock.read',
  },
  {
    id: 'parts-used',
    title: 'Are parts taken off stock when a job is done?',
    questions: ['job used parts', 'stock after completing a job'],
    keywords: ['completed', 'reopen', 'tracked parts', 'shelf'],
    answer:
      'Yes. When a job is completed, its tracked parts are taken off the shelf automatically. Reopening the job puts them back.',
    permission: 'stock.read',
  },
  {
    id: 'order-parts',
    title: 'How do I order parts from a supplier?',
    questions: ['purchase order', 'new order', 'order glass', 'order parts for a job'],
    keywords: ['ordering', 'new order', 'place order', 'supplier', 'for job', 'parts on order', 'order parts'],
    answer: 'Open Ordering.',
    steps: [
      'Press New order, choose the supplier and the shop it’s for, and add the parts. Mark a part For job to link it to a customer’s job.',
      'Press Place order when it’s sent to the supplier.',
      'Press Receive delivery when the parts arrive. You can receive part of an order and the rest later.',
    ],
    link: { href: '/ordering', label: 'Open Ordering' },
    permission: 'purchasing.write',
  },
  {
    id: 'suppliers',
    title: 'How do I add a supplier?',
    questions: ['new supplier', 'supplier part numbers', 'our account number with a supplier'],
    keywords: ['suppliers', 'account number', 'part numbers'],
    answer: 'Open Ordering, then Suppliers, and add the supplier with their part numbers and your account number with them.',
    link: { href: '/ordering/suppliers', label: 'Open Suppliers' },
    permission: 'purchasing.write',
  },

  // Search, reports and downloads
  {
    id: 'search',
    title: 'How do I find a job, invoice or part quickly?',
    questions: ['search box', 'find a job by number', 'find by PO number'],
    keywords: ['search', 'job number', 'invoice number', 'PO', 'VIN', 'plate', 'shortcut'],
    answer:
      'Use the search box at the top of every screen. Type a name, phone number, VIN, plate, job or invoice number, or PO number. Press / on a keyboard to jump to it. You only see results you are allowed to open.',
  },
  {
    id: 'sales-report',
    title: 'How much did we sell this month?',
    questions: ['sales report', 'GST collected', 'top customers', 'sales by shop'],
    keywords: ['reports', 'sales', 'GST', 'month', 'day'],
    answer:
      'Open Reports → Sales. It shows what you invoiced before GST, the GST and the total, by shop and by day or month, with your top customers. Void invoices are left out. Pick All locations to see both shops.',
    link: { href: '/reports/sales', label: 'Open Sales' },
    permission: 'reports.read',
  },
  {
    id: 'stock-value',
    title: 'What is our stock worth?',
    questions: ['stock value report', 'value of parts on the shelf'],
    keywords: ['stock value', 'cost', 'reports'],
    answer: 'Open Reports → Stock value to see the parts on the shelf at each shop and what they cost you.',
    link: { href: '/reports/stock-value', label: 'Open Stock value' },
    permission: 'reports.read',
  },
  {
    id: 'downloads',
    title: 'How do I download data for my accountant?',
    questions: ['export to Excel', 'download CSV', 'export customers', 'export payments'],
    keywords: ['download as a spreadsheet', 'CSV', 'Excel', 'accountant', 'export'],
    answer:
      'At the bottom of Reports, Download as a spreadsheet gives CSV files that open in Excel: Customers, Jobs and Payments (jobs and payments for the dates you pick).',
    link: { href: '/reports', label: 'Open Reports' },
    permission: 'reports.read',
  },

  // Settings
  {
    id: 'add-staff',
    title: 'How do I add a staff member?',
    questions: ['new employee', 'add a technician', 'add a user', 'someone left'],
    keywords: ['users', 'add user', 'role', 'temporary password', 'active'],
    answer:
      'Open Settings → Users and press Add user. Choose their role and shops and give them a temporary password. When someone leaves, turn off Active (can sign in); their history stays.',
    link: { href: '/settings/users', label: 'Open Users' },
    permission: 'users.manage',
  },
  {
    id: 'set-pin',
    title: 'How do I set a technician’s iPad PIN?',
    questions: ['change PIN', 'forgot PIN', 'new PIN'],
    keywords: ['PIN', 'iPad', 'users', 'technician', 'manager'],
    answer:
      'Open Settings → Users, open the person and set their PIN. Technicians and managers who use the shop iPad need one. Managers can set PINs for technicians at their own shop.',
    link: { href: '/settings/users', label: 'Open Users' },
    permission: 'users.manage',
  },
  {
    id: 'business-details',
    title: 'How do I change the business name or GST number on invoices?',
    questions: ['business address', 'our GST number', 'invoice header'],
    keywords: ['business', 'settings', 'GST number', 'address'],
    answer: 'Open Settings → Business. The name, GST number, address and contact details there are printed on invoices.',
    link: { href: '/settings/business', label: 'Open Business' },
    permission: 'settings.manage',
  },
  {
    id: 'shop-settings',
    title: 'How do I change a shop’s address, code or hours?',
    questions: ['shop code', 'what is the location code', 'shop address', 'time zone'],
    keywords: ['locations', 'code', 'NIS', 'address', 'time zone', 'hours'],
    answer:
      'Open Settings → Locations. Each shop has a name, a short code (the 3 letters shown on jobs and invoices, such as NIS), an address, a time zone, and the days and hours it’s open for bookings.',
    link: { href: '/settings/locations', label: 'Open Locations' },
    permission: 'locations.manage',
  },
  {
    id: 'activity-log',
    title: 'How do I see who changed something?',
    questions: ['audit log', 'who deleted', 'who changed the price', 'activity log'],
    keywords: ['activity log', 'before', 'after', 'filter'],
    answer:
      'Open Settings → Activity log. It lists every job, invoice, payment, price and staff change with before and after. Filter by person, kind of record or action.',
    link: { href: '/settings/audit', label: 'Open Activity log' },
    permission: 'audit.read',
  },
  {
    id: 'restore-deleted',
    title: 'How do I bring back something deleted by mistake?',
    questions: ['undelete', 'restore a customer', 'restore a job', 'recover deleted'],
    keywords: ['deleted items', 'restore', 'customers', 'vehicles', 'jobs', 'notes', 'photos', 'staff'],
    answer:
      'Open Settings → Deleted items and restore it. Customers, vehicles, jobs, notes, photos and staff can all be brought back. Invoices and payments are voided, never deleted.',
    link: { href: '/settings/deleted', label: 'Open Deleted items' },
    permission: 'audit.read',
  },
  {
    id: 'quickbooks',
    title: 'How does QuickBooks work with the app?',
    questions: ['connect QuickBooks', 'QuickBooks sync failed', 'send invoices to QuickBooks'],
    keywords: ['QuickBooks', 'Intuit', 'client ID', 'sync log', 'try again'],
    answer:
      'The app sends invoices, payments and supplier bills to QuickBooks Online for you. The owner sets it up under Settings → QuickBooks: choose one company or one per shop, enter the Intuit app keys, connect, then choose accounts and tax codes. The sync log shows what was sent, with Try again for anything that failed.',
    link: { href: '/settings/quickbooks', label: 'Open QuickBooks' },
    permission: 'quickbooks.manage',
  },
  {
    id: 'import-urable',
    title: 'How do I bring in our old Urable records?',
    questions: ['import old jobs', 'import customers', 'Urable export', 'migrate old data'],
    keywords: ['import old records', 'Urable', 'check files', 'spreadsheet template'],
    answer: 'The owner does this once, under Settings → Import old records.',
    steps: [
      'In Urable, export Customers and Jobs.',
      'Pick All locations, open Settings → Import old records and choose Urable export.',
      'Under Put every job in, pick the shop. A job can be moved later.',
      'Choose the two files and press Check files. Nothing is saved yet.',
      'If it says Ready to import, press Import and confirm.',
    ],
    link: { href: '/settings/import', label: 'Open Import' },
    permission: 'data.import',
  },
];

/** Starter questions per screen. Anything not listed uses the general ones. */
export const HELP_SUGGESTIONS: { prefix: string; ids: string[] }[] = [
  { prefix: '/jobs', ids: ['create-job', 'job-steps', 'edit-job', 'move-job'] },
  { prefix: '/today', ids: ['today', 'job-steps', 'job-notes-photos'] },
  { prefix: '/calendar', ids: ['book-job', 'move-booking', 'opening-hours'] },
  { prefix: '/customers', ids: ['add-customer', 'business-account', 'payment-many-invoices', 'statements'] },
  { prefix: '/invoices', ids: ['record-payment', 'void-invoice', 'payment-many-invoices', 'statements'] },
  { prefix: '/price-list', ids: ['change-prices', 'gst', 'stock-levels'] },
  { prefix: '/stock', ids: ['adjust-stock', 'stock-count', 'stock-transfer', 'low-stock'] },
  { prefix: '/ordering', ids: ['order-parts', 'suppliers'] },
  { prefix: '/reports', ids: ['sales-report', 'overdue', 'downloads'] },
  { prefix: '/settings', ids: ['add-staff', 'set-pin', 'restore-deleted', 'activity-log'] },
  { prefix: '', ids: ['create-job', 'record-payment', 'book-job', 'switch-shop', 'change-password'] },
];
