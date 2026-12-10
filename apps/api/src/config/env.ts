import { resolve } from 'node:path';
import { config } from 'dotenv';
import { z } from 'zod';

// .env lives at the repo root; the API may run from apps/api or the root.
config({ path: [resolve(process.cwd(), '.env'), resolve(process.cwd(), '../../.env')], quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  API_PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  SESSION_COOKIE_NAME: z.string().default('gd_session'),
  SESSION_TTL_HOURS: z.coerce.number().int().positive().default(168),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  /** Login attempts per minute per IP. */
  LOGIN_RATE_LIMIT: z.coerce.number().int().positive().default(10),
  /** Where uploaded files (job photos) are kept. Only "local" exists today; cloud storage comes later. */
  STORAGE_DRIVER: z.enum(['local']).default('local'),
  /** Folder for the local driver. Relative paths are resolved from the repo root. */
  STORAGE_LOCAL_DIR: z.string().default('storage'),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

export function env(): Env {
  if (!cached) {
    const parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(`Invalid environment: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`);
    }
    cached = parsed.data;
  }
  return cached;
}

/** Tests change env between runs. */
export function resetEnvCache(): void {
  cached = undefined;
}
