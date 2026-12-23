import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  QuickBooksCallbackError,
  QuickBooksConnectInput,
  QuickBooksConnectStartDto,
  QuickBooksConnectionDto,
  QuickBooksEnvironment,
  QuickBooksLocationMapInput,
  QuickBooksLocationOptionDto,
  QuickBooksMode,
  QuickBooksModeUpdateInput,
  QuickBooksStatusDto,
} from '@glassdesk/shared';
import { Prisma, type QuickBooksConnection } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { QuickBooksAuthError, QuickBooksClient } from './quickbooks.client';

/** `scope` of the connection in ONE_COMPANY mode. */
export const BUSINESS_SCOPE = 'business';
/** How long the owner has to finish signing in at Intuit. */
const STATE_TTL_MS = 15 * 60_000;
/** Refresh the access token when it has less than this left (they last an hour). */
const REFRESH_MARGIN_MS = 5 * 60_000;
const SETTINGS_PATH = '/settings/quickbooks';

interface ConnectState {
  /** Session that started it; the callback must come back on the same session. */
  sid: string;
  scope: string;
  loc: string | null;
  mode: QuickBooksMode;
  exp: number;
  nonce: string;
}

export interface CallbackQuery {
  code?: string;
  state?: string;
  realmId?: string;
  error?: string;
}

interface Department {
  Id: string;
  Name: string;
  FullyQualifiedName?: string;
}

@Injectable()
export class QuickBooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly client: QuickBooksClient,
  ) {}

  async status(): Promise<QuickBooksStatusDto> {
    const [settings, connections, shops] = await Promise.all([
      this.settings(),
      this.prisma.db.quickBooksConnection.findMany({ orderBy: { connectedAt: 'asc' } }),
      this.prisma.db.location.findMany({ where: { deletedAt: null }, orderBy: { name: 'asc' } }),
    ]);
    const people = await this.prisma.db.user.findMany({
      where: { id: { in: [...new Set(connections.map((c) => c.connectedById))] } },
      select: { id: true, name: true },
    });
    const nameOf = new Map(people.map((p) => [p.id, p.name]));
    return {
      configured: this.client.configured,
      environment: this.client.environment,
      mode: settings.quickbooksMode,
      connections: connections.map((c) => toDto(c, nameOf.get(c.connectedById) ?? null)),
      shops: shops.map((l) => ({
        id: l.id,
        code: l.code,
        name: l.name,
        quickbooksLocationId: l.quickbooksLocationId,
        quickbooksLocationName: l.quickbooksLocationName,
      })),
    };
  }

  async setMode(input: QuickBooksModeUpdateInput): Promise<QuickBooksStatusDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.businessSettings.findUnique({ where: { id: 1 } });
      if (!before) throw new NotFoundException('Business settings missing; run the seed');
      if (before.quickbooksMode === input.mode) return;
      if ((await tx.quickBooksConnection.count()) > 0) {
        throw new ConflictException('Disconnect QuickBooks before changing how it is set up.');
      }
      const after = await tx.businessSettings.update({
        where: { id: 1 },
        data: { quickbooksMode: input.mode },
      });
      await this.audit.record(tx, {
        entityType: 'BusinessSettings',
        entityId: '1',
        action: 'quickbooks_mode',
        before: { quickbooksMode: before.quickbooksMode },
        after: { quickbooksMode: after.quickbooksMode },
        locationId: null,
      });
    });
    return this.status();
  }

  /** Builds the Intuit sign-in link for the business (ONE_COMPANY) or one shop (PER_LOCATION). */
  async startConnect(input: QuickBooksConnectInput): Promise<QuickBooksConnectStartDto> {
    if (!this.client.configured) {
      throw new BadRequestException('QuickBooks app keys are not set on the server yet.');
    }
    const { quickbooksMode: mode } = await this.settings();
    if (mode === 'ONE_COMPANY' && input.locationId) {
      throw new BadRequestException(
        'QuickBooks is set up as one company for all shops; connect without a shop.',
      );
    }
    if (mode === 'PER_LOCATION') {
      if (!input.locationId) throw new BadRequestException('Choose the shop to connect.');
      const shop = await this.prisma.db.location.findFirst({
        where: { id: input.locationId, deletedAt: null },
      });
      if (!shop) throw new NotFoundException('Location not found');
    }
    const scope = input.locationId ?? BUSINESS_SCOPE;
    const existing = await this.prisma.db.quickBooksConnection.findUnique({ where: { scope } });
    if (existing?.status === 'CONNECTED') {
      throw new ConflictException(
        'Already connected. Disconnect first to connect a different company.',
      );
    }
    const state: ConnectState = {
      sid: requireAuth().sessionId,
      scope,
      loc: input.locationId,
      mode,
      exp: Date.now() + STATE_TTL_MS,
      nonce: randomBytes(9).toString('base64url'),
    };
    return { url: this.client.authorizeUrl(this.client.crypto.sign(state)) };
  }

  /**
   * Intuit sends the browser back here. Returns where to send it next: the settings page, with
   * ?connected=1 or ?error=<code>. Never throws for Intuit's or the user's mistakes.
   */
  async callback(query: CallbackQuery): Promise<string> {
    const fail = (code: QuickBooksCallbackError) => `${SETTINGS_PATH}?error=${code}`;
    if (!this.client.configured) return fail('failed');
    const state = query.state ? this.client.crypto.verify<ConnectState>(query.state) : null;
    if (!state || state.exp < Date.now() || state.sid !== requireAuth().sessionId)
      return fail('expired');
    if (query.error) return fail(query.error === 'access_denied' ? 'denied' : 'failed');
    if (!query.code || !query.realmId) return fail('failed');
    if ((await this.settings()).quickbooksMode !== state.mode) return fail('mode');

    const realmId = query.realmId;
    const elsewhere = await this.prisma.db.quickBooksConnection.findUnique({ where: { realmId } });
    // Not revoked: revoking would also cut off the shop that already uses this company.
    if (elsewhere && elsewhere.scope !== state.scope) return fail('in_use');

    let tokens;
    try {
      tokens = await this.client.exchangeCode(query.code);
    } catch {
      return fail('failed');
    }
    const companyName = await this.companyName(realmId, tokens.accessToken);
    const { crypto } = this.client;
    const data = {
      realmId,
      companyName,
      environment: this.client.environment,
      accessToken: crypto.encrypt(tokens.accessToken),
      refreshToken: crypto.encrypt(tokens.refreshToken),
      accessTokenExpiresAt: tokens.accessTokenExpiresAt,
      refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
      status: 'CONNECTED' as const,
      lastError: null,
      connectedById: requireAuth().userId,
      connectedAt: new Date(),
    };
    try {
      await this.prisma.db.$transaction(async (tx) => {
        const before = await tx.quickBooksConnection.findUnique({ where: { scope: state.scope } });
        const after = before
          ? await tx.quickBooksConnection.update({ where: { id: before.id }, data })
          : await tx.quickBooksConnection.create({
              data: { ...data, scope: state.scope, locationId: state.loc },
            });
        await this.audit.record(tx, {
          entityType: 'QuickBooksConnection',
          entityId: after.id,
          action: 'connect',
          before,
          after,
          locationId: state.loc,
        });
      });
    } catch (e) {
      // A second tab finishing at the same moment hits the unique realm or scope; the first one won.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')
        return fail('in_use');
      throw e;
    }
    return `${SETTINGS_PATH}?connected=1`;
  }

  async disconnect(id: string): Promise<void> {
    const removed = await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.quickBooksConnection.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('QuickBooks connection not found');
      await tx.quickBooksConnection.delete({ where: { id } });
      await this.audit.record(tx, {
        entityType: 'QuickBooksConnection',
        entityId: id,
        action: 'disconnect',
        before,
        after: null,
        locationId: before.locationId,
      });
      return before;
    });
    // After the commit, so a network hiccup can't keep a connection the owner removed.
    await this.client.revoke(this.client.crypto.decrypt(removed.refreshToken));
  }

  /** Locations set up inside the connected QuickBooks company (ONE_COMPANY mode). */
  async quickBooksLocations(): Promise<QuickBooksLocationOptionDto[]> {
    const conn = await this.businessConnection();
    const res = await this.withAccess(conn, (token) =>
      this.client.query<{ Department?: Department[] }>(
        conn.realmId,
        token,
        'select * from Department where Active = true maxresults 1000',
      ),
    );
    return (res.QueryResponse.Department ?? [])
      .map((d) => ({ id: d.Id, name: d.FullyQualifiedName ?? d.Name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** Sets which QuickBooks Location a shop's invoices, payments and bills are tagged with. */
  async mapShop(
    locationId: string,
    input: QuickBooksLocationMapInput,
  ): Promise<QuickBooksStatusDto> {
    let name: string | null = null;
    if (input.quickbooksLocationId) {
      const match = (await this.quickBooksLocations()).find(
        (l) => l.id === input.quickbooksLocationId,
      );
      if (!match)
        throw new BadRequestException('That location is not in QuickBooks (or is inactive there).');
      name = match.name;
    } else {
      await this.businessConnection();
    }
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.location.findFirst({ where: { id: locationId, deletedAt: null } });
      if (!before) throw new NotFoundException('Location not found');
      const after = await tx.location.update({
        where: { id: locationId },
        data: { quickbooksLocationId: input.quickbooksLocationId, quickbooksLocationName: name },
      });
      await this.audit.record(tx, {
        entityType: 'Location',
        entityId: locationId,
        action: 'quickbooks_location',
        before: { quickbooksLocationName: before.quickbooksLocationName },
        after: { quickbooksLocationName: after.quickbooksLocationName },
        locationId,
      });
    });
    return this.status();
  }

  /**
   * Runs `fn` with a valid access token, refreshing it first when it is about to expire.
   * Token refreshes are housekeeping, not a user action, so they are not audited.
   */
  async withAccess<T>(
    conn: QuickBooksConnection,
    fn: (accessToken: string) => Promise<T>,
  ): Promise<T> {
    if (conn.status !== 'CONNECTED')
      throw new ConflictException('QuickBooks needs to be connected again.');
    const { crypto } = this.client;
    let accessToken = crypto.decrypt(conn.accessToken);
    if (conn.accessTokenExpiresAt.getTime() - Date.now() < REFRESH_MARGIN_MS) {
      try {
        const tokens = await this.client.refresh(crypto.decrypt(conn.refreshToken));
        await this.prisma.db.quickBooksConnection.update({
          where: { id: conn.id },
          data: {
            accessToken: crypto.encrypt(tokens.accessToken),
            refreshToken: crypto.encrypt(tokens.refreshToken),
            accessTokenExpiresAt: tokens.accessTokenExpiresAt,
            refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
          },
        });
        accessToken = tokens.accessToken;
      } catch (e) {
        if (e instanceof QuickBooksAuthError) await this.needsReconnect(conn.id, e.message);
        throw e instanceof QuickBooksAuthError
          ? new ConflictException('QuickBooks needs to be connected again.')
          : e;
      }
    }
    try {
      return await fn(accessToken);
    } catch (e) {
      if (e instanceof QuickBooksAuthError) {
        await this.needsReconnect(conn.id, e.message);
        throw new ConflictException('QuickBooks needs to be connected again.');
      }
      throw e;
    }
  }

  private async needsReconnect(id: string, reason: string): Promise<void> {
    await this.prisma.db.quickBooksConnection.update({
      where: { id },
      data: { status: 'NEEDS_RECONNECT', lastError: reason },
    });
  }

  private async businessConnection(): Promise<QuickBooksConnection> {
    if ((await this.settings()).quickbooksMode !== 'ONE_COMPANY') {
      throw new BadRequestException(
        'QuickBooks Locations are only used with one company for all shops.',
      );
    }
    const conn = await this.prisma.db.quickBooksConnection.findUnique({
      where: { scope: BUSINESS_SCOPE },
    });
    if (!conn) throw new ConflictException('Connect QuickBooks first.');
    return conn;
  }

  private async companyName(realmId: string, accessToken: string): Promise<string | null> {
    try {
      const res = await this.client.request<{ CompanyInfo?: { CompanyName?: string } }>(
        realmId,
        accessToken,
        'GET',
        `companyinfo/${encodeURIComponent(realmId)}`,
      );
      return res.CompanyInfo?.CompanyName ?? null;
    } catch {
      return null;
    }
  }

  private async settings() {
    const s = await this.prisma.db.businessSettings.findUnique({ where: { id: 1 } });
    if (!s) throw new NotFoundException('Business settings missing; run the seed');
    return s;
  }
}

function toDto(c: QuickBooksConnection, connectedByName: string | null): QuickBooksConnectionDto {
  return {
    id: c.id,
    locationId: c.locationId,
    realmId: c.realmId,
    companyName: c.companyName,
    environment: c.environment as QuickBooksEnvironment,
    status: c.status,
    lastError: c.lastError,
    connectedAt: c.connectedAt.toISOString(),
    connectedByName,
  };
}
