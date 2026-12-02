import { Global, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { env } from '../config/env';

export type QueueName = 'quickbooks-sync';

/**
 * BullMQ wiring. Queues are created lazily on first use, so the API starts
 * without Redis until phase 9 (QuickBooks sync) actually enqueues work.
 * Requires Redis 6.2+.
 */
@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly queues = new Map<QueueName, Queue>();

  get(name: QueueName): Queue {
    let q = this.queues.get(name);
    if (!q) {
      const url = new URL(env().REDIS_URL);
      q = new Queue(name, {
        connection: {
          host: url.hostname,
          port: Number(url.port || 6379),
          password: url.password || undefined,
          maxRetriesPerRequest: null,
        },
        defaultJobOptions: { attempts: 5, backoff: { type: 'exponential', delay: 30_000 }, removeOnComplete: 1000 },
      });
      this.queues.set(name, q);
    }
    return q;
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all([...this.queues.values()].map((q) => q.close()));
  }
}

@Global()
@Module({ providers: [QueueService], exports: [QueueService] })
export class QueueModule {}
