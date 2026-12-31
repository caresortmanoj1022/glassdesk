import { Prisma } from '@prisma/client';
import type { Tx } from './types';

/**
 * Lock rows for the rest of the transaction, in id order so two requests never deadlock, so
 * changes to the same job, invoice or payment go one after the other instead of interleaving.
 * Raw SQL on purpose: Prisma has no SELECT ... FOR UPDATE. It returns nothing, so it reveals
 * nothing; read the rows through the scoped client after taking the lock.
 * When a request locks more than one kind, take invoices before jobs (payments and voids do).
 */
export async function lockRows(tx: Tx, table: 'invoices' | 'payments' | 'jobs', ids: string[]): Promise<void> {
  if (!ids.length) return;
  const raw = tx as unknown as { $queryRaw: (q: Prisma.Sql) => Promise<unknown> };
  const list = Prisma.join([...new Set(ids)].sort());
  await raw.$queryRaw(Prisma.sql`SELECT id FROM ${Prisma.raw(table)} WHERE id::text IN (${list}) ORDER BY id FOR UPDATE`);
}
