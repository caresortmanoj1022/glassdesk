import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Unit tests for screens and hooks, in a fake browser (jsdom). Playwright covers the real app (e2e/).
export default defineConfig({
  // tsconfig keeps JSX for Next to compile; the tests need it compiled here.
  esbuild: { jsx: 'automatic' },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
  },
});
