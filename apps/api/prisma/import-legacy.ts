/**
 * Imports the client's history from their old system. See docs/legacy-import.md.
 *
 *   pnpm import:legacy --dir <folder> --as <owner email>            trial run: checks, saves nothing
 *   pnpm import:legacy --dir <folder> --as <owner email> --commit   the real import
 *
 * The folder holds customers.csv, jobs.csv and (optionally) job-lines.csv in our template.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { formatCents, JOB_STATUS_LABELS } from '@glassdesk/shared';
import { importLegacy } from '../src/legacy-import/legacy-import';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dir = flag('--dir');
const ownerEmail = flag('--as');
const commit = args.includes('--commit');
if (!dir || !ownerEmail) {
  console.error('Usage: pnpm import:legacy --dir <folder> --as <owner email> [--commit]');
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
  console.info(`${commit ? 'IMPORT' : 'Trial run'} into database "${db}" from ${folder}\n`);
  try {
    const r = await importLegacy(
      prisma,
      { customers: read('customers.csv', true)!, jobs: read('jobs.csv', true)!, lines: read('job-lines.csv', false) },
      { ownerEmail: ownerEmail!, commit },
    );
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
