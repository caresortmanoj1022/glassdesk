#!/usr/bin/env node
/**
 * Runs a command against another database on the same Postgres server as DATABASE_URL in .env,
 * without editing .env. Used to keep e2e runs and demo recordings off the everyday database.
 *
 *   node scripts/with-db.mjs <database> [KEY=value ...] -- <command ...>
 *   node scripts/with-db.mjs glassdesk_e2e LOGIN_RATE_LIMIT=1000 -- pnpm dev
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [database, ...rest] = process.argv.slice(2);
const sep = rest.indexOf('--');
if (!database || !/^[a-z0-9_]+$/.test(database) || sep === -1 || sep === rest.length - 1) {
  console.error('Usage: node scripts/with-db.mjs <database> [KEY=value ...] -- <command ...>');
  process.exit(1);
}

function baseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const line = readFileSync(resolve(root, '.env'), 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith('DATABASE_URL='));
  if (!line) throw new Error('DATABASE_URL is not set in .env');
  return line
    .slice('DATABASE_URL='.length)
    .trim()
    .replace(/^["']|["']$/g, '');
}

const url = new URL(baseUrl());
url.pathname = `/${database}`;
const env = { ...process.env, DATABASE_URL: url.toString() };
for (const pair of rest.slice(0, sep)) {
  const i = pair.indexOf('=');
  if (i < 1) throw new Error(`Expected KEY=value, got "${pair}"`);
  env[pair.slice(0, i)] = pair.slice(i + 1);
}

const command = rest.slice(sep + 1).join(' ');
console.info(`[with-db] ${database}: ${command}`);
const child = spawn(command, { cwd: root, env, stdio: 'inherit', shell: true });
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
