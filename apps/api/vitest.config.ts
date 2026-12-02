import { realpathSync } from 'node:fs';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// On Windows, a lower-case drive letter ("d:\") in the working directory makes Node
// load @nestjs/core twice (once per spelling), which breaks Nest's DI. Use the
// canonical path as the root.
const root = realpathSync.native(__dirname);
process.chdir(realpathSync.native(process.cwd()));

export default defineConfig({
  root,
  // SWC emits decorator metadata, which NestJS dependency injection needs.
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    globalSetup: ['test/global-setup.ts'],
    setupFiles: ['test/setup-env.ts'],
    // Integration tests share one database; run files one after another.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
