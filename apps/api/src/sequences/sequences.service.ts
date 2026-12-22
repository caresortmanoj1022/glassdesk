import { Injectable } from '@nestjs/common';
import type { Tx } from '../prisma/types';

export type SequenceKey = 'job' | 'invoice' | 'stock_count' | 'stock_transfer' | 'purchase_order';

/**
 * Gap-free, never-reused numbers. The UPDATE takes a row lock that is held until
 * the surrounding transaction ends, so concurrent creators queue up, and a
 * rolled-back transaction gives its number back.
 */
@Injectable()
export class SequencesService {
  async next(tx: Tx, key: SequenceKey): Promise<number> {
    // Raw SQL on purpose: number_sequences is system-only and must run inside `tx`.
    const rows = await (tx as { $queryRaw: (q: TemplateStringsArray, ...v: unknown[]) => Promise<unknown> })
      .$queryRaw`UPDATE number_sequences SET next_value = next_value + 1 WHERE key = ${key} RETURNING next_value - 1 AS value`;
    const row = (rows as { value: number }[])[0];
    if (!row) throw new Error(`Number sequence "${key}" is missing; run the seed or migration`);
    return Number(row.value);
  }
}
