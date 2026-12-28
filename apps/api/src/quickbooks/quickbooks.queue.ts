import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import type { Job } from 'bullmq';
import { env } from '../config/env';
import { runAsBackground } from '../context/request-context';
import type { Tx } from '../prisma/types';
import { QueueService } from '../queue/queue.service';
import { BUSINESS_SCOPE, QuickBooksClient } from './quickbooks.client';

/** What the queue calls; QuickBooksSyncService registers itself. */
export interface QuickBooksSyncHandler {
  /** Sends one sync log row. Throws to have the queue try again later. */
  process(syncId: string): Promise<void>;
  /** Puts every row still waiting back on the queue (after a restart or a Redis outage). */
  sweep(): Promise<string[]>;
}

const QUEUE = 'quickbooks-sync';
/** Sent after the transaction that created the row has had time to commit. */
const COMMIT_DELAY_MS = 3_000;
const SWEEP_EVERY_MS = 5 * 60_000;

/**
 * BullMQ for QuickBooks. The sync log (quickbooks_syncs) is the source of truth; queue jobs only
 * say "look at row X now", so a lost job is picked up by the next sweep.
 */
@Injectable()
export class QuickBooksQueue implements OnApplicationBootstrap {
  private readonly logger = new Logger('QuickBooksQueue');
  private handler: QuickBooksSyncHandler | undefined;
  private started = false;

  constructor(
    private readonly queues: QueueService,
    private readonly client: QuickBooksClient,
  ) {}

  /** The worker is on in this process. */
  get running(): boolean {
    return this.started;
  }

  handle(handler: QuickBooksSyncHandler): void {
    this.handler = handler;
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.start();
  }

  /**
   * Starts the worker once app keys exist: at boot, or when the owner saves them in Settings.
   * Tests drive the handler themselves; without app keys there is nothing to send.
   */
  async start(): Promise<void> {
    if (this.started || env().NODE_ENV === 'test') return;
    if (!(await runAsBackground('quickbooks-start', () => this.client.isConfigured()))) return;
    this.started = true;
    this.queues.work(QUEUE, (job: Job) => this.run(job));
    try {
      const q = this.queues.get(QUEUE);
      await q.upsertJobScheduler('sweep', { every: SWEEP_EVERY_MS }, { name: 'sweep' });
      await q.add('sweep', {}, { attempts: 1 });
    } catch (e) {
      this.logger.warn(`QuickBooks queue unavailable (is Redis 6.2+ running?): ${(e as Error).message}`);
    }
  }

  /** Never throws: if Redis is down the row waits for the next sweep. */
  enqueue(syncId: string, delay = COMMIT_DELAY_MS): void {
    if (!this.running) return;
    this.queues
      .get(QUEUE)
      .add('send', { syncId }, { jobId: `sync-${syncId}-${Date.now()}`, delay })
      .catch((e: Error) => this.logger.warn(`Could not queue QuickBooks sync ${syncId}: ${e.message}`));
  }

  private async run(job: Job): Promise<void> {
    if (!this.handler) throw new Error('QuickBooks sync handler not registered');
    if (job.name === 'sweep') {
      for (const id of await this.handler.sweep()) this.enqueue(id, 0);
      return;
    }
    await this.handler.process((job.data as { syncId: string }).syncId);
  }
}

export interface OutboxEntry {
  /** Bill: one delivery received on a purchase order; entityId is its first stock movement. */
  entityType: 'Invoice' | 'Payment' | 'Bill';
  entityId: string;
  action: 'send' | 'void';
  /** The shop the record belongs to. */
  locationId: string;
  label: string;
  /** The record's own date (YYYY-MM-DD, business time zone), checked against the start date. */
  day: string;
}

/**
 * Adds a row to the QuickBooks sync log inside the caller's transaction, so a record and its
 * "send to QuickBooks" are saved together or not at all. Does nothing when that shop has no
 * QuickBooks connection or the record is dated before the start date.
 */
@Injectable()
export class QuickBooksOutbox {
  constructor(private readonly queue: QuickBooksQueue) {}

  async record(tx: Tx, entry: OutboxEntry): Promise<void> {
    const settings = await tx.businessSettings.findUnique({ where: { id: 1 } });
    const start = settings?.quickbooksStartDate?.toISOString().slice(0, 10);
    if (!settings || !start || entry.day < start) return;
    const connection = await tx.quickBooksConnection.findFirst({
      where: settings.quickbooksMode === 'ONE_COMPANY' ? { scope: BUSINESS_SCOPE } : { locationId: entry.locationId },
    });
    if (!connection) return;
    if (entry.action === 'void') {
      // Never queued to be sent (e.g. before connecting): nothing to undo in QuickBooks.
      const sent = await tx.quickBooksSync.findFirst({
        where: { realmId: connection.realmId, entityType: entry.entityType, entityId: entry.entityId, action: 'send' },
      });
      if (!sent) return;
    }
    const row = await tx.quickBooksSync.create({
      data: {
        realmId: connection.realmId,
        locationId: entry.locationId,
        entityType: entry.entityType,
        entityId: entry.entityId,
        action: entry.action,
        label: entry.label,
      },
    });
    this.queue.enqueue(row.id);
  }
}
