import { Controller, Get, Module } from '@nestjs/common';
import { APP_CONFIG } from '@glassdesk/shared';
import { Public } from '../common/decorators';
import { env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async check(): Promise<{ status: 'ok'; app: string; db: 'ok'; database?: string }> {
    await this.prisma.system.$queryRaw`SELECT 1`;
    const e = env();
    // Outside production, say which database is in use, so e2e tests can refuse the wrong one.
    const database =
      e.NODE_ENV === 'production' ? undefined : new URL(e.DATABASE_URL).pathname.slice(1);
    return { status: 'ok', app: APP_CONFIG.name, db: 'ok', ...(database ? { database } : {}) };
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
