import { Controller, Get, Logger, Module, type OnApplicationBootstrap } from '@nestjs/common';
import { APP_CONFIG } from '@glassdesk/shared';
import { Public } from '../common/decorators';
import { env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { clockMismatches, describeMismatch, type ClockMismatch } from './clock-check';

@Controller('health')
export class HealthController implements OnApplicationBootstrap {
  private readonly logger = new Logger('Health');

  constructor(private readonly prisma: PrismaService) {}

  /** Time zones of every shop. `prisma.system`: health runs with no user, and reads only zone names. */
  private async mismatches(): Promise<ClockMismatch[]> {
    const shops = await this.prisma.system.location.findMany({ distinct: ['timezone'], select: { timezone: true } });
    return clockMismatches(this.prisma.system, [APP_CONFIG.defaultTimezone, ...shops.map((s) => s.timezone)]);
  }

  async onApplicationBootstrap(): Promise<void> {
    try {
      for (const m of await this.mismatches()) {
        this.logger.error(`Time zone rules are out of date (${describeMismatch(m)}). Local times will be wrong: update Node.js.`);
      }
    } catch (err) {
      this.logger.warn(`Could not compare time zone rules: ${(err as Error).message}`);
    }
  }

  @Public()
  @Get()
  async check(): Promise<{ status: 'ok'; app: string; db: 'ok'; clock: 'ok' | 'out-of-date'; clockProblems?: string[]; database?: string }> {
    // `prisma.system`: a public check with no user; it only proves the database answers.
    await this.prisma.system.$queryRaw`SELECT 1`;
    const problems = (await this.mismatches()).map(describeMismatch);
    const e = env();
    // Outside production, say which database is in use, so e2e tests can refuse the wrong one.
    const database =
      e.NODE_ENV === 'production' ? undefined : new URL(e.DATABASE_URL).pathname.slice(1);
    return {
      status: 'ok',
      app: APP_CONFIG.name,
      db: 'ok',
      clock: problems.length ? 'out-of-date' : 'ok',
      ...(problems.length ? { clockProblems: problems } : {}),
      ...(database ? { database } : {}),
    };
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
