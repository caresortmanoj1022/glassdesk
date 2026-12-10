// Runs before every test file: point everything at the test database.
import { resolve } from 'node:path';
import { config } from 'dotenv';

config({ path: resolve(__dirname, '../../../.env'), quiet: true });
const url = process.env.DATABASE_URL_TEST;
if (!url || !/test/i.test(new URL(url).pathname)) {
  throw new Error('DATABASE_URL_TEST must be set and point at a database whose name contains "test"');
}
process.env.DATABASE_URL = url;
process.env.NODE_ENV = 'test';
process.env.LOGIN_RATE_LIMIT = '1000';
// Photos uploaded by tests go to a throwaway folder, never the real storage folder.
process.env.STORAGE_LOCAL_DIR = resolve(__dirname, '../.test-storage');
