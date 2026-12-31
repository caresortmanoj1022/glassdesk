import { CLIENT_HEADER } from '@glassdesk/shared';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly issues: { path: string; message: string }[] = [],
  ) {
    super(message);
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      [CLIENT_HEADER]: 'web',
      ...(body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
    // Keep the search too (e.g. ?q=), so signing in again lands on the same list.
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.assign(`/login?next=${next}`);
  }
  if (res.status === 204) return undefined as T;
  if (res.status === 429) throw new ApiError(429, 'Too many attempts. Wait a minute and try again.');
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data as { message?: string | string[]; issues?: { path: string; message: string }[] };
    const message = Array.isArray(d.message) ? d.message.join(', ') : (d.message ?? res.statusText);
    throw new ApiError(res.status, message, d.issues ?? []);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body ?? {}),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body ?? {}),
  delete: <T>(path: string) => request<T>('DELETE', path),
  /** Multipart upload; the browser sets the boundary header itself. */
  upload: <T>(path: string, form: FormData) => request<T>('POST', path, form),
};

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    return e.issues.length ? e.issues.map((i) => i.message).join('. ') : e.message;
  }
  return 'Something went wrong. Please try again.';
}
