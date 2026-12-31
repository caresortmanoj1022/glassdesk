/**
 * Imports the client's history from their old system. See docs/legacy-import.md.
 *
 *   pnpm import:legacy --dir <folder> --as <owner email>            trial run: checks, saves nothing
 *   pnpm import:legacy --dir <folder> --as <owner email> --commit   the real import
 *
 * The folder holds customers.csv, jobs.csv and (optionally) job-lines.csv in our template.
 *
 *   pnpm import:legacy --urable --shop <code or name> --dir <folder> --as <owner email> [--commit]
 *
 * reads customers.csv and jobs.csv exactly as Urable exports them instead, and puts every job in
 * that shop.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { formatCents, JOB_STATUS_LABELS } from '@glassdesk/shared';
import { importLegacy, type LegacyFiles } from '../src/legacy-import/legacy-import';
import { convertUrable } from '../src/legacy-import/urable';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dir = flag('--dir');
const ownerEmail = flag('--as');
const commit = args.includes('--commit');
const urable = args.includes('--urable');
const shop = flag('--shop');
if (!dir || !ownerEmail || (urable && !shop)) {
  console.error('Usage: pnpm import:legacy [--urable --shop <code or name>] --dir <folder> --as <owner email> [--commit]');
  process.exit(2);
}

const folder = resolve(process.env.INIT_CWD ?? process.cwd(), dir);
const read = (name: string, required: boolean) => {
  const path = join(folder, name);
  if (!existsSync(path)) {
    if (required) {
      console.error(`Missing ${path}`);
      process.exit(2);
    }
    return undefined;
  }
  return readFileSync(path, 'utf8');
};

async function main() {
  const prisma = new PrismaClient();
  const db = new URL(process.env.DATABASE_URL ?? 'postgres://x/unknown').pathname.slice(1);
  console.info(`${commit ? 'IMPORT' : 'Trial run'} into database "${db}" from ${folder}${urable ? ` (Urable export, all jobs to ${shop})` : ''}\n`);
  try {
    let files: LegacyFiles = { customers: read('customers.csv', true)!, jobs: read('jobs.csv', true)!, lines: urable ? undefined : read('job-lines.csv', false) };
    if (urable) {
      const u = convertUrable(files.customers, files.jobs, { shop: shop! });
      files = u.files;
      for (const w of u.warnings) console.info(`  note     ${w}`);
      console.info(`  ${u.mergedCustomers} customer(s) merged into another with the same name; ${u.cardsRemoved} card number(s) removed from notes.\n`);
    }
    const r = await importLegacy(prisma, files, { ownerEmail: ownerEmail!, commit });
    for (const w of r.warnings.slice(0, 200)) console.info(`  warning  ${w}`);
    if (r.warnings.length > 200) console.info(`  … and ${r.warnings.length - 200} more warnings`);
    if (r.errors.length) {
      for (const e of r.errors.slice(0, 200)) console.error(`  ERROR    ${e}`);
      if (r.errors.length > 200) console.error(`  … and ${r.errors.length - 200} more errors`);
      console.error(`\n${r.errors.length} error(s). Nothing was saved. Fix the files and run again.`);
      process.exitCode = 1;
      return;
    }
    const c = r.counts;
    const statuses = Object.entries(c.jobsByStatus)
      .map(([s, n]) => `${n} ${JOB_STATUS_LABELS[s as keyof typeof JOB_STATUS_LABELS].toLowerCase()}`)
      .join(', ');
    console.info(`\n${c.customers} customers, ${c.vehicles} vehicles`);
    console.info(`${c.jobs} jobs (${statuses}), ${c.lines} lines, ${c.notes} notes`);
    console.info(`${c.invoices} unpaid invoices carried over, ${formatCents(r.owingCents)} still owing; ${c.payments} part-payments`);
    console.info(`${r.warnings.length} warning(s).`);
    console.info(r.committed ? '\nSaved.' : '\nTrial run only: nothing was saved. Add --commit to import.');
  } finally {
    await prisma.$disconnect();
  }
}

void main();
