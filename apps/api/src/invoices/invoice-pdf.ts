import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import PDFDocument from 'pdfkit';
import { APP_CONFIG, formatCents, type InvoiceDto } from '@glassdesk/shared';

/**
 * The invoice as a PDF file, laid out like the printable invoice page in the web app.
 * Made on the server so it can be downloaded now and attached to emails later.
 * Uses the PDF built-in Helvetica, which covers English and French (Latin-1) text.
 */

const NAVY = '#0c1c4f';
const GREY = '#555555';
const LIGHT = '#dddddd';
const MARGIN = 50;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-21" → "21 Dec 2026", matching the web page. */
function day(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}
const qty = (q: string) => q.replace(/\.?0+$/, '') || '0';
const pct = (bps: number) => `${bps / 100}%`;

let logoCache: Buffer | null | undefined;
/** The client's logo from the web app's public folder; null when it can't be found (the PDF is still made). */
export function clientLogo(): Buffer | null {
  if (logoCache !== undefined) return logoCache;
  const rel = join('apps', 'web', 'public', APP_CONFIG.clientBrand.logo);
  for (let dir = __dirname; ; dir = dirname(dir)) {
    const path = join(dir, rel);
    if (existsSync(path)) return (logoCache = readFileSync(path));
    if (dirname(dir) === dir) return (logoCache = null);
  }
}

export function invoicePdfFileName(inv: Pick<InvoiceDto, 'number' | 'status'>): string {
  return `invoice-${inv.number}${inv.status === 'VOID' ? '-void' : ''}.pdf`;
}

export function renderInvoicePdf(inv: InvoiceDto, logo: Buffer | null, opts: { compress?: boolean } = {}): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'LETTER',
    margin: MARGIN,
    bufferPages: true,
    compress: opts.compress ?? true,
    info: { Title: `Invoice #${inv.number}`, Author: inv.issuer.businessName, Subject: inv.billToName },
  });
  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const left = MARGIN;
  const right = doc.page.width - MARGIN;
  const width = right - left;
  const bottom = () => doc.page.height - MARGIN - 20; // leave room for the page footer

  // ── Header: who it's from (left), invoice details (right)
  let y = MARGIN;
  if (logo) {
    try {
      doc.image(logo, left, y, { fit: [180, 50] });
      y += 60;
    } catch {
      // A broken logo file shouldn't stop the invoice.
    }
  }
  doc.fillColor('#111111').font('Helvetica-Bold').fontSize(10).text(inv.issuer.businessName, left, y, { width: 260 });
  doc.font('Helvetica');
  const from = [inv.issuer.locationName, ...inv.issuer.addressLines, inv.issuer.phone, inv.issuer.email].filter((l): l is string => !!l);
  for (const l of from) doc.text(l, { width: 260 });
  if (inv.businessGstNumber) doc.moveDown(0.3).text(`GST No. ${inv.businessGstNumber}`, { width: 260 });
  const leftEnd = doc.y;

  const metaX = right - 220;
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(26).text('INVOICE', metaX, MARGIN, { width: 220, align: 'right' });
  let my = doc.y + 6;
  const meta: [string, string | null][] = [
    ['Invoice', `#${inv.number}`],
    ['Date', day(inv.issueDate)],
    ['Due', inv.dueDate === inv.issueDate ? 'On receipt' : day(inv.dueDate)],
    ['PO number', inv.poNumber],
    ['Job', `#${inv.jobNumber}`],
  ];
  doc.fontSize(10);
  for (const [k, v] of meta) {
    if (!v) continue;
    doc.fillColor(GREY).font('Helvetica').text(k, metaX, my, { width: 100, align: 'right' });
    doc.fillColor('#111111').font('Helvetica-Bold').text(v, metaX + 108, my, { width: 112, align: 'right' });
    my = doc.y + 3;
  }

  // ── Bill to and vehicle
  y = Math.max(leftEnd, my) + 24;
  const colW = width / 2 - 12;
  const label = (text: string, x: number, at: number) =>
    doc.fillColor(GREY).font('Helvetica-Bold').fontSize(8).text(text.toUpperCase(), x, at, { width: colW, characterSpacing: 0.5 });

  label('Bill to', left, y);
  doc.fillColor('#111111').font('Helvetica-Bold').fontSize(10).text(inv.billToName, left, doc.y + 3, { width: colW });
  doc.font('Helvetica');
  for (const l of inv.billToAddress?.split('\n') ?? []) doc.text(l, { width: colW });
  if (inv.billToEmail) doc.text(inv.billToEmail, { width: colW });
  if (inv.customerGstNumber) doc.moveDown(0.3).text(`GST No. ${inv.customerGstNumber}`, { width: colW });
  const billEnd = doc.y;

  let vehicleEnd = y;
  if (inv.vehicleDescription || inv.vin) {
    const vx = left + width / 2 + 12;
    label('Vehicle', vx, y);
    doc.fillColor('#111111').fontSize(10);
    let vy = doc.y + 3;
    if (inv.vehicleDescription) {
      doc.font('Helvetica-Bold').text(inv.vehicleDescription, vx, vy, { width: colW });
      vy = doc.y;
    }
    if (inv.vin) doc.font('Helvetica').text(`VIN ${inv.vin}`, vx, vy, { width: colW });
    vehicleEnd = doc.y;
  }

  // ── Lines
  const qtyW = 50;
  const priceW = 80;
  const amountW = 80;
  const descW = width - qtyW - priceW - amountW - 16;
  const cols = { desc: left, qty: left + descW + 8, price: left + descW + 8 + qtyW + 8, amount: right - amountW };

  const tableHead = (at: number) => {
    doc.fillColor(GREY).font('Helvetica-Bold').fontSize(8);
    doc.text('DESCRIPTION', cols.desc, at, { width: descW, characterSpacing: 0.5 });
    doc.text('QTY', cols.qty, at, { width: qtyW, align: 'right', characterSpacing: 0.5 });
    doc.text('PRICE', cols.price, at, { width: priceW, align: 'right', characterSpacing: 0.5 });
    doc.text('AMOUNT', cols.amount, at, { width: amountW, align: 'right', characterSpacing: 0.5 });
    const lineY = at + 14;
    doc.moveTo(left, lineY).lineTo(right, lineY).lineWidth(1.5).strokeColor(NAVY).stroke();
    return lineY + 6;
  };

  y = tableHead(Math.max(billEnd, vehicleEnd) + 28);
  for (const l of inv.lines) {
    const sub = [l.code, l.taxable ? `${l.taxCode ?? 'Tax'} ${pct(l.taxRateBps)}` : 'No GST'].filter(Boolean).join(' · ');
    doc.font('Helvetica').fontSize(10);
    const descH = doc.heightOfString(l.description, { width: descW });
    doc.fontSize(8);
    const subH = doc.heightOfString(sub, { width: descW });
    const rowH = descH + subH + 2;
    if (y + rowH + 8 > bottom()) {
      doc.addPage();
      y = tableHead(MARGIN);
    }
    doc.fillColor('#111111').font('Helvetica').fontSize(10);
    doc.text(l.description, cols.desc, y, { width: descW });
    doc.text(qty(l.quantity), cols.qty, y, { width: qtyW, align: 'right' });
    doc.text(formatCents(l.unitPriceCents), cols.price, y, { width: priceW, align: 'right' });
    doc.text(formatCents(l.lineSubtotalCents), cols.amount, y, { width: amountW, align: 'right' });
    doc.fillColor('#666666').fontSize(8).text(sub, cols.desc, y + descH + 2, { width: descW });
    y += rowH + 6;
    doc.moveTo(left, y - 3).lineTo(right, y - 3).lineWidth(0.5).strokeColor(LIGHT).stroke();
  }

  // ── Totals
  const totals: { k: string; v: string; bold?: boolean; rule?: boolean }[] = [{ k: 'Subtotal', v: formatCents(inv.subtotalCents) }];
  for (const t of inv.taxBreakdown) totals.push({ k: `${t.taxCode ?? 'Tax'} ${pct(t.taxRateBps)}`, v: formatCents(t.taxCents) });
  totals.push({ k: 'Total (CAD)', v: formatCents(inv.totalCents), bold: true, rule: true });
  if (inv.amountPaidCents > 0) totals.push({ k: 'Paid', v: `-${formatCents(inv.amountPaidCents)}` });
  if (inv.status !== 'VOID') totals.push({ k: 'Balance due', v: formatCents(inv.balanceCents), bold: true });

  const boxW = 220;
  const boxX = right - boxW;
  if (y + totals.length * 18 + 10 > bottom()) {
    doc.addPage();
    y = MARGIN;
  }
  y += 8;
  for (const t of totals) {
    if (t.rule) {
      doc.moveTo(boxX, y).lineTo(right, y).lineWidth(1.5).strokeColor(NAVY).stroke();
      y += 5;
    }
    doc.fillColor('#111111').font(t.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10);
    doc.text(t.k, boxX, y, { width: boxW - 100 });
    doc.text(t.v, boxX + boxW - 100, y, { width: 100, align: 'right' });
    y += 16;
  }

  // ── Notes and disclaimer (pdfkit moves to a new page by itself when text runs past the bottom)
  if (inv.notes) {
    doc.fillColor('#111111').font('Helvetica').fontSize(10).text(inv.notes, left, y + 20, { width });
    y = doc.y;
  }
  if (inv.disclaimerText) {
    doc.font('Helvetica').fontSize(8);
    if (y + 28 + doc.heightOfString(inv.disclaimerText, { width }) > bottom() && y > MARGIN + 200) {
      doc.addPage();
      y = MARGIN - 20;
    }
    doc.moveTo(left, y + 20).lineTo(right, y + 20).lineWidth(0.5).strokeColor(LIGHT).stroke();
    doc.fillColor(GREY).text(inv.disclaimerText, left, y + 28, { width, lineGap: 1.5 });
  }

  // ── VOID stamp and page footers, on every page
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    if (inv.status === 'VOID') {
      const cx = doc.page.width / 2;
      const cy = doc.page.height / 3;
      doc.save().rotate(-12, { origin: [cx, cy] }).fillOpacity(0.35).strokeOpacity(0.35);
      doc.rect(cx - 110, cy - 34, 220, 68).lineWidth(4).strokeColor('#dc2626').stroke();
      doc.fillColor('#dc2626').font('Helvetica-Bold').fontSize(48).text('VOID', cx - 110, cy - 24, { width: 220, align: 'center', characterSpacing: 6, lineBreak: false });
      doc.restore();
    }
    // Writing below the bottom margin would start a new page, so lift it for the footer.
    const keep = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc
      .fillColor(GREY)
      .font('Helvetica')
      .fontSize(8)
      .text(`Invoice #${inv.number} · Page ${i - range.start + 1} of ${range.count}`, left, doc.page.height - MARGIN + 10, {
        width,
        align: 'center',
        lineBreak: false,
      });
    doc.page.margins.bottom = keep;
  }

  doc.end();
  return done;
}
