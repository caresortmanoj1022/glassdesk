import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { APP_CONFIG, QUICKBOOKS_EXEMPT_KEY } from '@glassdesk/shared';
import type {
  QuickBooksAccountingDto,
  QuickBooksAccountingInput,
  QuickBooksAppKeysDto,
  QuickBooksAppKeysInput,
  QuickBooksCallbackError,
  QuickBooksPreferencesInput,
  QuickBooksSyncDto,
  QuickBooksSyncPageDto,
  QuickBooksSyncQuery,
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
import { env } from '../config/env';
import { requireAuth } from '../context/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { BUSINESS_SCOPE, QuickBooksApiError, QuickBooksAuthError, QuickBooksClient } from './quickbooks.client';
import {
  EXPENSE_ACCOUNTS_QUERY,
  INCOME_ACCOUNTS_QUERY,
  onlyTypes,
  suggestExpenseAccount,
  suggestIncomeAccount,
  suggestTaxCode,
  TAX_CODES_QUERY,
  type QboAccount,
  type QboTaxCode,
} from './quickbooks.accounting';
import { tokenCrypto } from './quickbooks.crypto';
import { QuickBooksKeys } from './quickbooks.keys';
import { QuickBooksQueue } from './quickbooks.queue';

/** Today (YYYY-MM-DD) in the business's time zone. */
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: APP_CONFIG.defaultTimezone }).format(new Date());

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

/** QuickBooks' error code when a name is already used, here by an inactive location. */
const DUPLICATE_NAME = '6240';
const TRACK_LOCATIONS_HINT =
  'Turn on location tracking in QuickBooks first (Settings → Account and settings → Advanced → Categories → Track locations). QuickBooks Plus and Advanced have it.';

@Injectable()
export class QuickBooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly client: QuickBooksClient,
    private readonly queue: QuickBooksQueue,
    private readonly keys: QuickBooksKeys,
  ) {}

  async status(): Promise<QuickBooksStatusDto> {
    const [settings, connections, shops, pending, failed] = await Promise.all([
      this.settings(),
      this.prisma.db.quickBooksConnection.findMany({ orderBy: { connectedAt: 'asc' } }),
      this.prisma.db.location.findMany({ where: { deletedAt: null }, orderBy: { name: 'asc' } }),
      this.prisma.db.quickBooksSync.count({ where: { status: 'PENDING' } }),
      this.prisma.db.quickBooksSync.count({ where: { status: 'FAILED' } }),
    ]);
    const people = await this.prisma.db.user.findMany({
      where: { id: { in: [...new Set(connections.map((c) => c.connectedById))] } },
      select: { id: true, name: true },
    });
    const nameOf = new Map(people.map((p) => [p.id, p.name]));
    const keys = await this.keys.get();
    return {
      configured: !!keys,
      environment: await this.client.environment(),
      appKeys: this.appKeys(settings, keys?.source ?? null),
      mode: settings.quickbooksMode,
      walkIns: settings.quickbooksWalkIns,
      startDate: settings.quickbooksStartDate?.toISOString().slice(0, 10) ?? null,
      pending,
      failed,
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

  /**
   * Saves the app keys from developer.intuit.com. The secret is stored encrypted; an empty secret
   * keeps the saved one. Changing the app or switching sandbox/production needs every company
   * disconnected first, because their tokens belong to the old app.
   */
  async setAppKeys(input: QuickBooksAppKeysInput): Promise<QuickBooksStatusDto> {
    const e = env();
    if (e.QUICKBOOKS_CLIENT_ID) {
      throw new ConflictException('The QuickBooks keys are set on the server, so they cannot be changed here.');
    }
    if (!e.QUICKBOOKS_TOKEN_KEY) {
      throw new ConflictException(
        'The server has no encryption key (QUICKBOOKS_TOKEN_KEY) yet, so the keys cannot be stored safely.',
      );
    }
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.businessSettings.findUnique({ where: { id: 1 } });
      if (!before) throw new NotFoundException('Business settings missing; run the seed');
      const newApp =
        before.quickbooksClientId !== input.clientId || before.quickbooksEnvironment !== input.environment;
      if (newApp && (await tx.quickBooksConnection.count()) > 0) {
        throw new ConflictException(
          'Disconnect QuickBooks before changing the Client ID or switching between sandbox and production.',
        );
      }
      const secret = input.clientSecret ? tokenCrypto().encrypt(input.clientSecret) : before.quickbooksClientSecret;
      if (!secret) throw new BadRequestException('Enter the Client Secret.');
      const after = await tx.businessSettings.update({
        where: { id: 1 },
        data: {
          quickbooksClientId: input.clientId,
          quickbooksClientSecret: secret,
          quickbooksEnvironment: input.environment,
        },
      });
      const shown = (s: typeof before) => ({
        quickbooksClientId: s.quickbooksClientId,
        quickbooksEnvironment: s.quickbooksEnvironment,
        quickbooksClientSecret: s.quickbooksClientSecret,
      });
      await this.audit.record(tx, {
        entityType: 'BusinessSettings',
        entityId: '1',
        action: 'quickbooks_keys',
        before: shown(before),
        after: { ...shown(after), secretReplaced: !!input.clientSecret },
        locationId: null,
      });
    });
    this.keys.forget();
    await this.queue.start();
    return this.status();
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
    if (!(await this.client.isConfigured())) {
      throw new BadRequestException('QuickBooks app keys are not set yet.');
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
    return { url: await this.client.authorizeUrl(this.client.crypto.sign(state)) };
  }

  /**
   * Intuit sends the browser back here. Returns where to send it next: the settings page, with
   * ?connected=1 or ?error=<code>. Never throws for Intuit's or the user's mistakes.
   */
  async callback(query: CallbackQuery): Promise<string> {
    const fail = (code: QuickBooksCallbackError) => `${SETTINGS_PATH}?error=${code}`;
    if (!(await this.client.isConfigured())) return fail('failed');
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
      environment: await this.client.environment(),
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
        // Only what happens from the first connection on goes to QuickBooks, unless the owner says otherwise.
        const settings = await tx.businessSettings.findUnique({ where: { id: 1 } });
        if (settings && !settings.quickbooksStartDate) {
          await tx.businessSettings.update({
            where: { id: 1 },
            data: { quickbooksStartDate: new Date(`${today()}T00:00:00Z`) },
          });
          await this.audit.record(tx, {
            entityType: 'BusinessSettings',
            entityId: '1',
            action: 'quickbooks_preferences',
            before: { quickbooksStartDate: null },
            after: { quickbooksStartDate: today() },
            locationId: null,
          });
        }
      });
    } catch (e) {
      // A second tab finishing at the same moment hits the unique realm or scope; the first one won.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')
        return fail('in_use');
      throw e;
    }
    return `${SETTINGS_PATH}?connected=1`;
  }

  /** How walk-ins appear in QuickBooks, and from which day records are sent. */
  async setPreferences(input: QuickBooksPreferencesInput): Promise<QuickBooksStatusDto> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.businessSettings.findUnique({ where: { id: 1 } });
      if (!before) throw new NotFoundException('Business settings missing; run the seed');
      const data = {
        ...(input.walkIns ? { quickbooksWalkIns: input.walkIns } : {}),
        ...(input.startDate ? { quickbooksStartDate: new Date(`${input.startDate}T00:00:00Z`) } : {}),
      };
      if (!Object.keys(data).length) return;
      const after = await tx.businessSettings.update({ where: { id: 1 }, data });
      await this.audit.record(tx, {
        entityType: 'BusinessSettings',
        entityId: '1',
        action: 'quickbooks_preferences',
        before: { quickbooksWalkIns: before.quickbooksWalkIns, quickbooksStartDate: before.quickbooksStartDate },
        after: { quickbooksWalkIns: after.quickbooksWalkIns, quickbooksStartDate: after.quickbooksStartDate },
        locationId: null,
      });
    });
    return this.status();
  }

  /** The sync log, newest first. */
  async syncLog(query: QuickBooksSyncQuery): Promise<QuickBooksSyncPageDto> {
    const rows = await this.prisma.db.quickBooksSync.findMany({
      where: query.status ? { status: query.status } : {},
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: query.limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });
    const page = rows.slice(0, query.limit);
    const paymentIds = page.filter((r) => r.entityType === 'Payment').map((r) => r.entityId);
    const payments = paymentIds.length
      ? await this.prisma.db.payment.findMany({ where: { id: { in: paymentIds } }, select: { id: true, customerId: true } })
      : [];
    const customerOf = new Map(payments.map((p) => [p.id, p.customerId]));
    const billIds = page.filter((r) => r.entityType === 'Bill').map((r) => r.entityId);
    const deliveries = billIds.length
      ? await this.prisma.db.stockMovement.findMany({
          where: { id: { in: billIds } },
          select: { id: true, orderLine: { select: { orderId: true } } },
        })
      : [];
    const orderOf = new Map(deliveries.map((m) => [m.id, m.orderLine?.orderId]));
    const link = (r: (typeof page)[number]) =>
      r.entityType === 'Invoice'
        ? `/invoices/${r.entityId}`
        : r.entityType === 'Bill'
          ? orderOf.get(r.entityId)
            ? `/ordering/${orderOf.get(r.entityId)}`
            : null
          : customerOf.has(r.entityId)
            ? `/customers/${customerOf.get(r.entityId)}`
            : null;
    return {
      items: page.map(
        (r): QuickBooksSyncDto => ({
          id: r.id,
          entityType: r.entityType,
          entityId: r.entityId,
          label: r.label,
          action: r.action,
          status: r.status,
          attempts: r.attempts,
          lastError: r.lastError,
          warning: r.warning,
          locationId: r.locationId,
          createdAt: r.createdAt.toISOString(),
          sentAt: r.sentAt?.toISOString() ?? null,
          link: link(r),
        }),
      ),
      nextCursor: rows.length > query.limit ? (page.at(-1)?.id ?? null) : null,
    };
  }

  /** Puts a failed row back in the queue, after someone fixed what QuickBooks complained about. */
  async retry(id: string): Promise<void> {
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.quickBooksSync.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Not found in the QuickBooks log');
      if (before.status !== 'FAILED') throw new ConflictException('Only failed ones can be tried again.');
      await tx.quickBooksSync.update({ where: { id }, data: { status: 'PENDING', lastError: null } });
      await this.audit.record(tx, {
        entityType: 'QuickBooksSync',
        entityId: id,
        action: 'retry',
        before: { status: before.status, lastError: before.lastError },
        after: { status: 'PENDING' },
        locationId: before.locationId,
      });
    });
    this.queue.enqueue(id, 0);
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

  /**
   * The income account and tax codes a company uses, with QuickBooks' own lists to choose from.
   * Until the owner saves, the automatic picks are shown (and are what sending would use).
   */
  async accounting(connectionId: string): Promise<QuickBooksAccountingDto> {
    const conn = await this.connection(connectionId);
    const [lists, taxes] = await Promise.all([this.accountingLists(conn), this.taxKeys()]);
    const savedMap = (conn.taxCodeMap as Record<string, string> | null) ?? {};
    const known = (id: string | null | undefined, list: { Id: string }[]) =>
      id && list.some((o) => o.Id === id) ? id : null;
    return {
      connectionId: conn.id,
      incomeAccounts: lists.accounts.map(option),
      expenseAccounts: lists.expenses.map(option),
      taxCodes: lists.codes.map((c) => ({ id: c.Id, name: c.Name })),
      incomeAccountId:
        known(conn.incomeAccountId, lists.accounts) ?? suggestIncomeAccount(lists.accounts)?.Id ?? null,
      expenseAccountId:
        known(conn.expenseAccountId, lists.expenses) ?? suggestExpenseAccount(lists.expenses)?.Id ?? null,
      taxes: taxes.map((t) => ({
        ...t,
        taxCodeId: known(savedMap[t.key], lists.codes) ?? suggestTaxCode(lists.codes, t.key)?.Id ?? null,
      })),
      saved: !!conn.incomeAccountId && !!conn.expenseAccountId && taxes.every((t) => !!savedMap[t.key]),
    };
  }

  /** Saves the owner's choice. Only what is sent from now on uses it; QuickBooks keeps the rest as it is. */
  async setAccounting(connectionId: string, input: QuickBooksAccountingInput): Promise<QuickBooksAccountingDto> {
    const conn = await this.connection(connectionId);
    const [lists, taxes] = await Promise.all([this.accountingLists(conn), this.taxKeys()]);
    if (!lists.accounts.some((a) => a.Id === input.incomeAccountId)) {
      throw new BadRequestException('That income account is not in QuickBooks (or is inactive there).');
    }
    if (!lists.expenses.some((a) => a.Id === input.expenseAccountId)) {
      throw new BadRequestException('That account for supplier bills is not in QuickBooks (or is inactive there).');
    }
    const map: Record<string, string> = {};
    for (const t of taxes) {
      const id = input.taxCodes[t.key];
      if (!id) throw new BadRequestException(`Choose a QuickBooks tax code for ${t.label}.`);
      if (!lists.codes.some((c) => c.Id === id)) {
        throw new BadRequestException(`The tax code chosen for ${t.label} is not in QuickBooks (or is inactive there).`);
      }
      map[t.key] = id;
    }
    await this.prisma.db.$transaction(async (tx) => {
      const before = await tx.quickBooksConnection.findUnique({ where: { id: conn.id } });
      if (!before) throw new NotFoundException('QuickBooks connection not found');
      await tx.quickBooksConnection.update({
        where: { id: conn.id },
        data: { incomeAccountId: input.incomeAccountId, expenseAccountId: input.expenseAccountId, taxCodeMap: map },
      });
      await this.audit.record(tx, {
        entityType: 'QuickBooksConnection',
        entityId: conn.id,
        action: 'quickbooks_accounting',
        before: {
          incomeAccountId: before.incomeAccountId,
          expenseAccountId: before.expenseAccountId,
          taxCodeMap: before.taxCodeMap,
        },
        after: { incomeAccountId: input.incomeAccountId, expenseAccountId: input.expenseAccountId, taxCodeMap: map },
        locationId: conn.locationId,
      });
    });
    return this.accounting(conn.id);
  }

  private async connection(id: string): Promise<QuickBooksConnection> {
    const conn = await this.prisma.db.quickBooksConnection.findUnique({ where: { id } });
    if (!conn) throw new NotFoundException('QuickBooks connection not found');
    return conn;
  }

  private async accountingLists(conn: QuickBooksConnection) {
    return this.withAccess(conn, async (token) => {
      const [accounts, expenses, codes] = await Promise.all([
        this.client.query<{ Account?: QboAccount[] }>(conn.realmId, token, INCOME_ACCOUNTS_QUERY),
        this.client.query<{ Account?: QboAccount[] }>(conn.realmId, token, EXPENSE_ACCOUNTS_QUERY),
        this.client.query<{ TaxCode?: QboTaxCode[] }>(conn.realmId, token, TAX_CODES_QUERY),
      ]);
      const byName = (a: { Name: string }, b: { Name: string }) => a.Name.localeCompare(b.Name);
      return {
        accounts: onlyTypes(accounts.QueryResponse.Account ?? [], 'Income').sort(byName),
        expenses: onlyTypes(expenses.QueryResponse.Account ?? [], 'Cost of Goods Sold', 'Expense').sort(byName),
        codes: (codes.QueryResponse.TaxCode ?? []).filter((c) => c.Active !== false).sort(byName),
      };
    });
  }

  /** The taxes invoices can carry: each active tax rate, and lines without tax. */
  private async taxKeys(): Promise<{ key: string; label: string }[]> {
    const rates = await this.prisma.db.taxRate.findMany({ where: { isActive: true }, orderBy: { code: 'asc' } });
    return [
      ...rates.map((r) => ({ key: r.code, label: `${r.name} (${r.rateBps / 100}%)` })),
      { key: QUICKBOOKS_EXEMPT_KEY, label: 'No tax' },
    ];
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

  /**
   * Creates a QuickBooks Location named after the shop and tags the shop with it, so the owner
   * doesn't have to type the shops into QuickBooks. If QuickBooks already has an active location
   * with that name, that one is used instead.
   */
  async createShopLocation(locationId: string): Promise<QuickBooksStatusDto> {
    const conn = await this.businessConnection();
    const shop = await this.prisma.db.location.findFirst({ where: { id: locationId, deletedAt: null } });
    if (!shop) throw new NotFoundException('Location not found');
    const name = shop.name.trim().slice(0, 100);

    const same = (await this.quickBooksLocations()).find(
      (l) => l.name.toLowerCase() === name.toLowerCase(),
    );
    let quickbooksLocationId = same?.id;
    if (!quickbooksLocationId) {
      const prefs = await this.withAccess(conn, (token) =>
        this.client.query<{
          Preferences?: { AccountingInfoPrefs?: { TrackDepartments?: boolean } }[];
        }>(conn.realmId, token, 'select * from Preferences'),
      );
      if (prefs.QueryResponse.Preferences?.[0]?.AccountingInfoPrefs?.TrackDepartments !== true) {
        throw new BadRequestException(TRACK_LOCATIONS_HINT);
      }
      try {
        const res = await this.withAccess(conn, (token) =>
          this.client.request<{ Department: Department }>(conn.realmId, token, 'POST', 'department', {
            Name: name,
          }),
        );
        quickbooksLocationId = res.Department.Id;
      } catch (e) {
        if (!(e instanceof QuickBooksApiError)) throw e;
        throw new BadRequestException(
          e.code === DUPLICATE_NAME
            ? `QuickBooks already has a location called “${name}”, but it is inactive. Make it active in QuickBooks, then pick it here.`
            : `QuickBooks did not create the location: ${e.message}`,
        );
      }
    }
    return this.mapShop(locationId, { quickbooksLocationId });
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

  private appKeys(
    s: Awaited<ReturnType<QuickBooksService['settings']>>,
    source: QuickBooksAppKeysDto['source'],
  ): QuickBooksAppKeysDto {
    const e = env();
    const server = !!e.QUICKBOOKS_CLIENT_ID;
    return {
      source,
      clientId: server ? `${e.QUICKBOOKS_CLIENT_ID.slice(0, 6)}…` : s.quickbooksClientId,
      secretSet: server ? !!e.QUICKBOOKS_CLIENT_SECRET : !!s.quickbooksClientSecret,
      environment: server ? e.QUICKBOOKS_ENVIRONMENT : s.quickbooksEnvironment === 'production' ? 'production' : 'sandbox',
      canEdit: !server && !!e.QUICKBOOKS_TOKEN_KEY,
      missingEncryptionKey: !e.QUICKBOOKS_TOKEN_KEY,
      redirectUri: this.client.redirectUri(),
    };
  }

  private async settings() {
    const s = await this.prisma.db.businessSettings.findUnique({ where: { id: 1 } });
    if (!s) throw new NotFoundException('Business settings missing; run the seed');
    return s;
  }
}

const option = (a: QboAccount) => ({ id: a.Id, name: a.FullyQualifiedName ?? a.Name });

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
