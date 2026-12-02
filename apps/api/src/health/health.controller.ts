import { Controller, Get, Module } from '@nestjs/common';
import { APP_CONFIG } from '@glassdesk/shared';
import { Public } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async check(): Promise<{ status: 'ok'; app: string; db: 'ok' }> {
    await this.prisma.system.$queryRaw`SELECT 1`;
    return { status: 'ok', app: APP_CONFIG.name, db: 'ok' };
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
