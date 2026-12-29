/**
 * A local stand-in for QuickBooks Online, for demo videos when there is no Intuit account.
 * It answers the few calls GlassDesk makes (sign-in, tokens, customers, items, invoices, payments,
 * locations, tax codes) and shows what it received at its home page. Nothing leaves this computer.
 *
 * The API uses it when started with QUICKBOOKS_STANDIN_URL=http://localhost:4555 (sandbox only).
 * Run on its own:  node demo/fake-quickbooks.mjs
 */
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

export const STANDIN_PORT = Number(process.env.STANDIN_PORT ?? 4555);
const COMPANY = 'Perfect Auto Glass (practice company)';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (n) => `$${Number(n ?? 0).toFixed(2)}`;

export function startFakeQuickBooks(port = STANDIN_PORT) {
  let next = 100;
  const store = {
    Customer: [],
    Item: [],
    Invoice: [],
    Payment: [],
    Vendor: [],
    Bill: [],
    Account: [
      { Id: '79', SyncToken: '0', Name: 'Services', AccountType: 'Income' },
      { Id: '80', SyncToken: '0', Name: 'Sales of Product Income', AccountType: 'Income' },
      { Id: '90', SyncToken: '0', Name: 'Cost of Goods Sold', AccountType: 'Cost of Goods Sold' },
      { Id: '91', SyncToken: '0', Name: 'Supplies', AccountType: 'Expense' },
    ],
    TaxCode: [
      { Id: '4', SyncToken: '0', Name: 'GST', Active: true },
      { Id: '6', SyncToken: '0', Name: 'Exempt', Active: true },
    ],
    Department: [
      { Id: '1', SyncToken: '0', Name: 'Nisku', Active: true },
      { Id: '2', SyncToken: '0', Name: 'Leduc', Active: true },
    ],
    // Location tracking is on, so GlassDesk may create locations here.
    Preferences: [{ Id: '1', SyncToken: '0', AccountingInfoPrefs: { TrackDepartments: true } }],
  };
  const nameOf = (list, id) => store[list].find((r) => r.Id === id)?.DisplayName ?? store[list].find((r) => r.Id === id)?.Name ?? id;

  function query(sql) {
    const entity = /from (\w+)/i.exec(sql)[1];
    const conditions = [...sql.matchAll(/(\w+) = '((?:\\'|[^'])*)'/g)].map((m) => [m[1], m[2].replace(/\\'/g, "'")]);
    const rows = (store[entity] ?? []).filter((r) =>
      conditions.every(([field, value]) => (field.endsWith('Ref') ? r[field]?.value === value : String(r[field]) === value)),
    );
    return { [entity]: rows };
  }

  function write(entity, operation, body) {
    const list = store[entity];
    if (body.Id) {
      const current = list.find((r) => r.Id === body.Id);
      if (!current) return [400, { Fault: { Error: [{ Message: 'Object Not Found', code: '610' }] } }];
      const updated = {
        ...(body.sparse ? current : {}),
        ...body,
        Id: current.Id,
        SyncToken: String(Number(current.SyncToken) + 1),
        ...(operation?.includes('void') ? { Voided: true } : {}),
      };
      list.splice(list.indexOf(current), 1, updated);
      return [200, { [entity]: updated }];
    }
    const field = entity === 'Customer' || entity === 'Vendor' ? 'DisplayName' : entity === 'Item' || entity === 'Department' ? 'Name' : null;
    // Customer and vendor names share one list in QuickBooks.
    const others = entity === 'Customer' ? store.Vendor : entity === 'Vendor' ? store.Customer : [];
    if (field && [...list, ...others].some((r) => r[field] === body[field])) {
      return [400, { Fault: { Error: [{ Message: 'Duplicate Name Exists Error', code: '6240' }] } }];
    }
    const rec = { ...body, Id: String(next++), SyncToken: '0', ...(entity === 'Department' ? { Active: true } : {}) };
    if (entity === 'Invoice') {
      const sub = rec.Line.reduce((s, l) => s + l.Amount, 0);
      const tax = rec.Line.reduce((s, l) => s + (l.SalesItemLineDetail.TaxCodeRef.value === '4' ? Math.round(l.Amount * 5) / 100 : 0), 0);
      rec.TotalAmt = Math.round((sub + tax) * 100) / 100;
      rec.TaxAmt = Math.round(tax * 100) / 100;
    }
    if (entity === 'Bill') {
      const sub = rec.Line.reduce((s, l) => s + l.Amount, 0);
      const tax = rec.Line.reduce((s, l) => s + (l.AccountBasedExpenseLineDetail.TaxCodeRef.value === '4' ? Math.round(l.Amount * 5) / 100 : 0), 0);
      rec.TotalAmt = Math.round((sub + tax) * 100) / 100;
      rec.TaxAmt = Math.round(tax * 100) / 100;
    }
    list.push(rec);
    return [200, { [entity]: rec }];
  }

  function signInPage(url) {
    const back = new URL(url.searchParams.get('redirect_uri'));
    back.search = new URLSearchParams({ code: 'practice', state: url.searchParams.get('state'), realmId: '9130' }).toString();
    return page(
      'Sign in to QuickBooks (stand-in)',
      `<p class="note">Practice stand-in for Intuit's sign-in page. Nothing leaves this computer.</p>
       <div class="card"><h2>Allow access to ${esc(COMPANY)}?</h2>
       <p>The shop app wants to send invoices, payments, supplier bills, customers, vendors and items to this company.</p>
       <a class="btn" href="${esc(back)}">Allow</a></div>`,
    );
  }

  function homePage() {
    const rows = (list, cells) => list.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') || '<tr><td colspan="9">Nothing yet</td></tr>';
    const invoices = rows(store.Invoice, (r) => [
      esc(r.DocNumber),
      esc(nameOf('Customer', r.CustomerRef?.value)),
      esc(r.TxnDate),
      r.DepartmentRef ? esc(nameOf('Department', r.DepartmentRef.value)) : '—',
      r.Line.map((l) => `${esc(l.Description)} · ${money(l.Amount)} · ${esc(nameOf('TaxCode', l.SalesItemLineDetail.TaxCodeRef.value))}`).join('<br>'),
      money(r.TaxAmt),
      `<b>${money(r.TotalAmt)}</b>`,
      r.Voided ? 'Void' : 'Open',
    ]);
    const payments = rows(store.Payment, (r) => [
      esc(nameOf('Customer', r.CustomerRef?.value)),
      esc(r.TxnDate),
      `<b>${money(r.TotalAmt)}</b>`,
      (r.Line ?? []).map((l) => `Invoice ${esc(store.Invoice.find((i) => i.Id === l.LinkedTxn[0].TxnId)?.DocNumber)} · ${money(l.Amount)}`).join('<br>'),
      r.Voided ? 'Void' : '',
    ]);
    const bills = rows(store.Bill, (r) => [
      esc(r.DocNumber),
      esc(nameOf('Vendor', r.VendorRef?.value)),
      esc(r.TxnDate),
      r.DepartmentRef ? esc(nameOf('Department', r.DepartmentRef.value)) : '—',
      r.Line.map((l) => `${esc(l.Description)} · ${money(l.Amount)} · ${esc(nameOf('Account', l.AccountBasedExpenseLineDetail.AccountRef.value))}`).join('<br>'),
      money(r.TaxAmt),
      `<b>${money(r.TotalAmt)}</b>`,
    ]);
    const vendors = rows(store.Vendor, (r) => [esc(r.DisplayName), esc(r.PrimaryEmailAddr?.Address), esc(r.AcctNum)]);
    const customers = rows(store.Customer, (r) => [esc(r.DisplayName), esc(r.PrimaryEmailAddr?.Address), esc(r.PrimaryPhone?.FreeFormNumber)]);
    const items = rows(store.Item, (r) => [esc(r.Name), esc(r.Sku), esc(r.Type), money(r.UnitPrice)]);
    return page(
      `${COMPANY}`,
      `<p class="note">Practice stand-in for QuickBooks Online: this is what it received from the shop app.</p>
       <h2>Invoices</h2><table><tr><th>No.</th><th>Customer</th><th>Date</th><th>Location</th><th>Lines</th><th>GST</th><th>Total</th><th></th></tr>${invoices}</table>
       <h2>Payments</h2><table><tr><th>Customer</th><th>Date</th><th>Amount</th><th>Paid</th><th></th></tr>${payments}</table>
       <h2>Bills</h2><table><tr><th>Bill no.</th><th>Vendor</th><th>Date</th><th>Location</th><th>Lines</th><th>GST</th><th>Total</th></tr>${bills}</table>
       <h2>Vendors</h2><table><tr><th>Name</th><th>Email</th><th>Account no.</th></tr>${vendors}</table>
       <h2>Customers</h2><table><tr><th>Name</th><th>Email</th><th>Phone</th></tr>${customers}</table>
       <h2>Products and services</h2><table><tr><th>Name</th><th>SKU</th><th>Type</th><th>Price</th></tr>${items}</table>`,
    );
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);
    const send = (status, data) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(data));
    };
    let body = '';
    for await (const chunk of req) body += chunk;

    if (url.pathname === '/') return html(res, homePage());
    if (url.pathname === '/connect/oauth2') return html(res, signInPage(url));
    if (url.pathname === '/oauth2/v1/tokens/bearer') {
      return send(200, { access_token: `practice-${next++}`, refresh_token: 'practice-refresh', expires_in: 3600, x_refresh_token_expires_in: 8_726_400 });
    }
    if (url.pathname === '/v2/oauth2/tokens/revoke') return send(200, {});
    const parts = url.pathname.split('/').slice(4); // after /v3/company/{realm}
    const [kind, id] = parts;
    if (!kind) return send(404, {});
    if (kind === 'companyinfo') return send(200, { CompanyInfo: { CompanyName: COMPANY, Country: 'CA' } });
    if (kind === 'query') return send(200, { QueryResponse: query(url.searchParams.get('query')) });
    const entity = kind.charAt(0).toUpperCase() + kind.slice(1);
    if (!store[entity]) return send(400, { Fault: { Error: [{ Message: `Unsupported: ${entity}` }] } });
    if (req.method === 'GET') {
      const found = store[entity].find((r) => r.Id === id);
      return found ? send(200, { [entity]: found }) : send(400, { Fault: { Error: [{ Message: 'Object Not Found', code: '610' }] } });
    }
    const op = url.searchParams.get('operation');
    const [status, out] = write(entity, op && `${op}${url.searchParams.get('include') ? `&include=${url.searchParams.get('include')}` : ''}`, JSON.parse(body || '{}'));
    return send(status, out);
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

function html(res, content) {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(content);
}

function page(title, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    body{font:15px/1.45 system-ui,sans-serif;margin:0;background:#f4f5f7;color:#1d2433}
    header{background:#334155;color:#fff;padding:14px 28px;font-weight:600;font-size:18px}
    main{padding:20px 28px;max-width:1150px}
    .note{background:#fff7d6;border:1px solid #f0d77a;padding:8px 12px;border-radius:8px;display:inline-block}
    h2{margin:22px 0 8px;font-size:17px}
    table{border-collapse:collapse;width:100%;background:#fff;border-radius:8px;overflow:hidden}
    th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #e5e7eb;vertical-align:top;font-size:14px}
    th{background:#eef1f4;font-weight:600}
    .card{background:#fff;border-radius:12px;padding:24px;max-width:460px;margin-top:20px;box-shadow:0 1px 3px #0002}
    .btn{display:inline-block;background:#334155;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:8px}
  </style></head><body><header>QuickBooks stand-in</header><main><h1 style="font-size:22px">${esc(title)}</h1>${body}</main></body></html>`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await startFakeQuickBooks();
  console.info(`QuickBooks stand-in on http://localhost:${STANDIN_PORT}`);
}
