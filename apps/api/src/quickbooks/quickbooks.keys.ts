import { Injectable } from '@nestjs/common';
import type { QuickBooksEnvironment, QuickBooksKeySource } from '@glassdesk/shared';
import { env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { tokenCrypto } from './quickbooks.crypto';

export interface QuickBooksAppKeys {
  clientId: string;
  clientSecret: string;
  environment: QuickBooksEnvironment;
  source: QuickBooksKeySource;
}

/** Saved keys are re-read this often, so a change made by another server process is picked up. */
const TTL_MS = 10_000;

/**
 * The QuickBooks app keys. Keys in .env win (they lock the settings page); otherwise the ones the
 * owner saved in Settings → QuickBooks. Either way the server needs QUICKBOOKS_TOKEN_KEY, which
 * encrypts the tokens and the saved Client Secret.
 */
@Injectable()
export class QuickBooksKeys {
  private cache: { at: number; keys: QuickBooksAppKeys | null } | undefined;

  constructor(private readonly prisma: PrismaService) {}

  /** null = QuickBooks is off. Needs a request or background context. */
  async get(): Promise<QuickBooksAppKeys | null> {
    const e = env();
    if (!e.QUICKBOOKS_TOKEN_KEY) return null;
    if (e.QUICKBOOKS_CLIENT_ID) {
      return e.QUICKBOOKS_CLIENT_SECRET
        ? {
            clientId: e.QUICKBOOKS_CLIENT_ID,
            clientSecret: e.QUICKBOOKS_CLIENT_SECRET,
            environment: e.QUICKBOOKS_ENVIRONMENT,
            source: 'server',
          }
        : null;
    }
    if (this.cache && Date.now() - this.cache.at < TTL_MS) return this.cache.keys;
    const s = await this.prisma.db.businessSettings.findUnique({
      where: { id: 1 },
      select: { quickbooksClientId: true, quickbooksClientSecret: true, quickbooksEnvironment: true },
    });
    let keys: QuickBooksAppKeys | null = null;
    if (s?.quickbooksClientId && s.quickbooksClientSecret) {
      try {
        keys = {
          clientId: s.quickbooksClientId,
          clientSecret: tokenCrypto().decrypt(s.quickbooksClientSecret),
          environment: s.quickbooksEnvironment === 'production' ? 'production' : 'sandbox',
          source: 'settings',
        };
      } catch {
        // Saved under a different QUICKBOOKS_TOKEN_KEY: unreadable, so the owner has to enter it again.
        keys = null;
      }
    }
    this.cache = { at: Date.now(), keys };
    return keys;
  }

  /** After the owner saves new keys. */
  forget(): void {
    this.cache = undefined;
  }
}
