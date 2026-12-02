import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { config } from 'dotenv';

/**
 * Brings the test database up to the latest migration once per run.
 * `migrate deploy` never drops data; each test file wipes and re-seeds its own
 * fixtures (test/fixtures.ts), and only on a database whose name contains "test".
 */
export default function setup(): void {
  config({ path: resolve(__dirname, '../../../.env'), quiet: true });
  const url = process.env.DATABASE_URL_TEST;
  if (!url) throw new Error('DATABASE_URL_TEST is not set (see .env.example)');
  if (!/test/i.test(new URL(url).pathname)) {
    throw new Error('DATABASE_URL_TEST must point at a database whose name contains "test"');
  }
  try {
    execSync('pnpm exec prisma migrate deploy', {
      cwd: resolve(__dirname, '..'),
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe',
    });
  } catch (e) {
    const err = e as { stderr?: Buffer; stdout?: Buffer };
    throw new Error(`prisma migrate deploy failed:\n${err.stdout?.toString() ?? ''}${err.stderr?.toString() ?? ''}`);
  }
}
