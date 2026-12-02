import { Global, Injectable, Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { createScopedClient, type ScopedPrismaClient } from './location-scope';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  /**
   * UNSCOPED client. Only for: auth/sessions, sequences, health, and looking up
   * display names. Every use outside those needs a comment explaining why.
   */
  readonly system: PrismaClient;
  /** Location-scoped client. Use this everywhere else. */
  readonly db: ScopedPrismaClient;

  constructor() {
    this.system = new PrismaClient();
    this.db = createScopedClient(this.system);
  }

  async onModuleInit(): Promise<void> {
    await this.system.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.system.$disconnect();
  }
}

@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}
