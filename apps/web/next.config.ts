import { resolve } from 'node:path';
import { config } from 'dotenv';
import type { NextConfig } from 'next';

// Shared repo-root .env (API_INTERNAL_URL, SESSION_COOKIE_NAME).
config({ path: resolve(__dirname, '../../.env'), quiet: true });

const apiUrl = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Hide the dev-only Next.js badge so it stays out of demos and recordings.
  devIndicators: false,
  // Linting runs once at the repo root (pnpm lint).
  eslint: { ignoreDuringBuilds: true },
  env: { SESSION_COOKIE_NAME: process.env.SESSION_COOKIE_NAME ?? 'gd_session' },
  // The browser only talks to the web origin; /api/* is proxied to the API so the
  // session cookie stays same-origin.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
