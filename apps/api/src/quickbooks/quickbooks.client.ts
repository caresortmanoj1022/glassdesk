import { Injectable } from '@nestjs/common';
import type { QuickBooksEnvironment } from '@glassdesk/shared';
import { env } from '../config/env';
import { QuickBooksCrypto } from './quickbooks.crypto';

const INTUIT = {
  authorize: 'https://appcenter.intuit.com/connect/oauth2',
  token: 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
  revoke: 'https://developer.api.intuit.com/v2/oauth2/tokens/revoke',
  api: {
    sandbox: 'https://sandbox-quickbooks.api.intuit.com',
    production: 'https://quickbooks.api.intuit.com',
  } as Record<QuickBooksEnvironment, string>,
};

/**
 * Intuit's addresses, or a local stand-in's (QUICKBOOKS_STANDIN_URL, for demo videos without an
 * Intuit account; see apps/web/demo/fake-quickbooks.mjs). Never with the production environment.
 */
function urls(environment: QuickBooksEnvironment) {
  const standIn = env().QUICKBOOKS_STANDIN_URL.replace(/\/$/, '');
  if (standIn && environment !== 'production') {
    return {
      authorize: `${standIn}/connect/oauth2`,
      token: `${standIn}/oauth2/v1/tokens/bearer`,
      revoke: `${standIn}/v2/oauth2/tokens/revoke`,
      api: standIn,
    };
  }
  return { ...INTUIT, api: INTUIT.api[environment] };
}
/** QuickBooks Online API minor version; pins field behaviour. */
export const QUICKBOOKS_MINOR_VERSION = '75';
const SCOPE = 'com.intuit.quickbooks.accounting';
/** `scope` of the connection in ONE_COMPANY mode. */
export const BUSINESS_SCOPE = 'business';

/** The one place that talks to the network. Tests replace `fetch`. */
@Injectable()
export class QuickBooksHttp {
  fetch: typeof fetch = (input, init) => globalThis.fetch(input, init);
}

export interface QuickBooksTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}

/** Intuit refused the refresh token or the code: the owner has to connect again. */
export class QuickBooksAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuickBooksAuthError';
  }
}

/** QuickBooks answered with an error. `message` is Intuit's own text, readable enough to show. */
export class QuickBooksApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** QuickBooks' error code, e.g. "6240" for a duplicate name. */
    readonly code?: string,
  ) {
    super(message);
    this.name = 'QuickBooksApiError';
  }
}

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  x_refresh_token_expires_in: number;
}

interface Fault {
  Fault?: { Error?: { Message?: string; Detail?: string; code?: string }[] };
}

/** Intuit OAuth 2.0 and the QuickBooks Online accounting API, without any database access. */
@Injectable()
export class QuickBooksClient {
  private cryptoCache: { key: string; crypto: QuickBooksCrypto } | undefined;

  constructor(private readonly http: QuickBooksHttp) {}

  /** Keys are set, so connecting can work. */
  get configured(): boolean {
    const e = env();
    return !!(e.QUICKBOOKS_CLIENT_ID && e.QUICKBOOKS_CLIENT_SECRET && e.QUICKBOOKS_TOKEN_KEY);
  }

  get environment(): QuickBooksEnvironment {
    return env().QUICKBOOKS_ENVIRONMENT;
  }

  get crypto(): QuickBooksCrypto {
    const key = env().QUICKBOOKS_TOKEN_KEY;
    if (this.cryptoCache?.key !== key)
      this.cryptoCache = { key, crypto: new QuickBooksCrypto(key) };
    return this.cryptoCache.crypto;
  }

  redirectUri(): string {
    const e = env();
    return (
      e.QUICKBOOKS_REDIRECT_URI || `${e.WEB_ORIGIN.replace(/\/$/, '')}/api/quickbooks/callback`
    );
  }

  authorizeUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: env().QUICKBOOKS_CLIENT_ID,
      response_type: 'code',
      scope: SCOPE,
      redirect_uri: this.redirectUri(),
      state,
    });
    return `${urls(this.environment).authorize}?${params}`;
  }

  exchangeCode(code: string): Promise<QuickBooksTokens> {
    return this.token({ grant_type: 'authorization_code', code, redirect_uri: this.redirectUri() });
  }

  refresh(refreshToken: string): Promise<QuickBooksTokens> {
    return this.token({ grant_type: 'refresh_token', refresh_token: refreshToken });
  }

  /** Best effort: a failed revoke must not stop a disconnect. */
  async revoke(token: string): Promise<void> {
    try {
      await this.http.fetch(urls(this.environment).revoke, {
        method: 'POST',
        headers: {
          ...this.basicAuth(),
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
    } catch {
      // QuickBooks drops unused tokens on its own after 100 days.
    }
  }

  /** Calls the accounting API. `path` is relative to /v3/company/{realmId}/. */
  async request<T>(
    realmId: string,
    accessToken: string,
    method: 'GET' | 'POST',
    path: string,
    body?: unknown,
  ): Promise<T> {
    // Built by hand: URLSearchParams would turn the %20s in a query into '+'.
    const sep = path.includes('?') ? '&' : '?';
    const url = `${urls(this.environment).api}/v3/company/${encodeURIComponent(realmId)}/${path}${sep}minorversion=${QUICKBOOKS_MINOR_VERSION}`;
    const res = await this.http.fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as T & Fault;
    if (res.status === 401)
      throw new QuickBooksAuthError('QuickBooks did not accept the access token');
    const fault = json.Fault?.Error?.[0];
    if (!res.ok || fault) {
      const message =
        [fault?.Message, fault?.Detail].filter(Boolean).join(': ') ||
        `QuickBooks error ${res.status}`;
      throw new QuickBooksApiError(message, res.status, fault?.code);
    }
    return json;
  }

  /** Runs a QuickBooks query ("select * from Department where Active = true"). */
  query<T>(realmId: string, accessToken: string, sql: string): Promise<{ QueryResponse: T }> {
    return this.request(realmId, accessToken, 'GET', `query?query=${encodeURIComponent(sql)}`);
  }

  private async token(form: Record<string, string>): Promise<QuickBooksTokens> {
    const res = await this.http.fetch(urls(this.environment).token, {
      method: 'POST',
      headers: {
        ...this.basicAuth(),
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(form).toString(),
    });
    const json = (await res.json().catch(() => ({}))) as Partial<TokenResponse> & {
      error?: string;
    };
    if (!res.ok || !json.access_token || !json.refresh_token) {
      if (json.error === 'invalid_grant' || res.status === 400 || res.status === 401) {
        throw new QuickBooksAuthError(
          `QuickBooks refused the sign-in (${json.error ?? res.status})`,
        );
      }
      throw new QuickBooksApiError(`QuickBooks sign-in failed (${res.status})`, res.status);
    }
    const now = Date.now();
    return {
      accessToken: json.access_token,
      refreshToken: json.refresh_token,
      accessTokenExpiresAt: new Date(now + (json.expires_in ?? 3600) * 1000),
      refreshTokenExpiresAt: new Date(now + (json.x_refresh_token_expires_in ?? 8_640_000) * 1000),
    };
  }

  private basicAuth(): Record<string, string> {
    const e = env();
    const pair = Buffer.from(`${e.QUICKBOOKS_CLIENT_ID}:${e.QUICKBOOKS_CLIENT_SECRET}`).toString(
      'base64',
    );
    return { Authorization: `Basic ${pair}` };
  }
}
