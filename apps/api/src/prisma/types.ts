import type { Prisma } from '@prisma/client';

/** A transaction client from either the scoped or the system client (both are typed as PrismaClient). */
export type Tx = Prisma.TransactionClient;
