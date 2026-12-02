import { defineConfig } from 'prisma/config';

// Environment comes from the repo-root .env via `dotenv -e ../../.env` in package scripts.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
});
