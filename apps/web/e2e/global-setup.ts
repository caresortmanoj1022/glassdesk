import type { FullConfig } from '@playwright/test';

/**
 * E2E tests create payments, counts, transfers and jobs that can never be deleted (they are
 * voided or append-only). So they refuse to run unless the app is using the e2e database,
 * which keeps the everyday and demo data clean.
 */
export default async function globalSetup(config: FullConfig): Promise<void> {
  const base = config.projects[0]?.use.baseURL ?? 'http://localhost:3000';
  let database: string | undefined;
  let clockProblems: string[] | undefined;
  try {
    const res = await fetch(`${base}/api/health`);
    ({ database, clockProblems } = (await res.json()) as { database?: string; clockProblems?: string[] });
  } catch {
    throw new Error(`Cannot reach the app at ${base}. Start it with "pnpm dev:e2e".`);
  }
  if (!database?.includes('e2e')) {
    throw new Error(
      `E2E tests only run against the e2e database, but the app at ${base} is using "${database ?? 'unknown'}". ` +
        'Run "pnpm e2e:db" once (or to start fresh), then "pnpm dev:e2e", then "pnpm test:e2e".',
    );
  }
  // The browser has current time zone rules; a server with old ones is an hour out and the
  // date and opening-hours tests fail in confusing ways.
  if (clockProblems?.length) {
    throw new Error(`The app's time zone rules are out of date (${clockProblems.join('; ')}). Update Node.js (24.22.1 or later).`);
  }
}
