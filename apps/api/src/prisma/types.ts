import type { Prisma } from '@prisma/client';
import type { ScopedPrismaClient } from './location-scope';

/** A transaction client from either the scoped or the system client. */
export type Tx =
  | Prisma.TransactionClient
  | Omit<ScopedPrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'>;
