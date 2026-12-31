import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { vi } from 'vitest';

export interface ApiCall {
  method: string;
  /** Path after `/api`, with the query string. */
  path: string;
  body: unknown;
}

type Reply = unknown | { status: number; body?: unknown };
type Route = [method: string, path: string | RegExp, reply: Reply | ((body: unknown) => Reply)];

/**
 * Stands in for the API: answers `fetch('/api/…')` from the routes given and records every
 * request, so a test can check what the screen sent. An unknown request fails the test.
 */
export function fakeApi(routes: Route[]): ApiCall[] {
  const calls: ApiCall[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const method = init.method ?? 'GET';
      const path = url.replace(/^\/api/, '');
      const body = typeof init.body === 'string' ? JSON.parse(init.body) : undefined;
      calls.push({ method, path, body });
      const route = routes.find(
        ([m, p]) =>
          m === method && (typeof p === 'string' ? path.split('?')[0] === p : p.test(path)),
      );
      if (!route) throw new Error(`No fake API route for ${method} ${path}`);
      const reply =
        typeof route[2] === 'function' ? (route[2] as (b: unknown) => Reply)(body) : route[2];
      const { status, body: out } =
        reply && typeof reply === 'object' && 'status' in reply
          ? (reply as { status: number; body?: unknown })
          : { status: 200, body: reply };
      return new Response(status === 204 ? null : JSON.stringify(out ?? {}), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });
    }),
  );
  return calls;
}

/** Renders inside a fresh query cache (no retries, so errors show at once) with a user to drive it. */
export function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    user: userEvent.setup(),
    client,
    ...render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>),
  };
}
