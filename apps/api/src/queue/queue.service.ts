import { Global, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { Queue, Worker, type ConnectionOptions, type Processor } from 'bullmq';
import { env } from '../config/env';

export type QueueName = 'quickbooks-sync';

/**
 * BullMQ wiring. Queues and workers are created lazily on first use, so the API starts
 * without Redis while QuickBooks is switched off. Requires Redis 6.2+.
 */
@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly queues = new Map<QueueName, Queue>();
  private readonly workers: Worker[] = [];

  get(name: QueueName): Queue {
    let q = this.queues.get(name);
    if (!q) {
      q = new Queue(name, {
        connection: this.connection(),
        defaultJobOptions: {
          attempts: 5,
          backoff: { type: 'exponential', delay: 30_000 },
          removeOnComplete: 1000,
          removeOnFail: 1000,
        },
      });
      this.queues.set(name, q);
    }
    return q;
  }

  /** Starts a worker in this process. One job at a time unless `concurrency` says otherwise. */
  work(name: QueueName, processor: Processor, concurrency = 1): Worker {
    const worker = new Worker(name, processor, { connection: this.connection(), concurrency });
    this.workers.push(worker);
    return worker;
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all(this.workers.map((w) => w.close()));
    await Promise.all([...this.queues.values()].map((q) => q.close()));
  }

  private connection(): ConnectionOptions {
    const url = new URL(env().REDIS_URL);
    return {
      host: url.hostname,
      port: Number(url.port || 6379),
      password: url.password || undefined,
      maxRetriesPerRequest: null,
    };
  }
}

@Global()
@Module({ providers: [QueueService], exports: [QueueService] })
export class QueueModule {}
