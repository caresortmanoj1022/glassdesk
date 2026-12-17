import { Controller, Get, Module, Query, Res } from '@nestjs/common';
import { exportQuerySchema, type ExportQuery } from '@glassdesk/shared';
import type { Response } from 'express';
import { RequirePermission } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ExportsService } from './exports.service';

@Controller('exports')
export class ExportsController {
  constructor(private readonly exports: ExportsService) {}

  @RequirePermission('reports.read')
  @Get('customers.csv')
  async customers(@Res({ passthrough: true }) res: Response): Promise<string> {
    await this.send(res, 'customers', {});
    return this.exports.customers();
  }

  @RequirePermission('reports.read')
  @Get('jobs.csv')
  async jobs(@Query(new ZodValidationPipe(exportQuerySchema)) q: ExportQuery, @Res({ passthrough: true }) res: Response): Promise<string> {
    await this.send(res, 'jobs', q);
    return this.exports.jobs(q);
  }

  @RequirePermission('reports.read')
  @Get('payments.csv')
  async payments(@Query(new ZodValidationPipe(exportQuerySchema)) q: ExportQuery, @Res({ passthrough: true }) res: Response): Promise<string> {
    await this.send(res, 'payments', q);
    return this.exports.payments(q);
  }

  /** e.g. jobs-NIS-2026-12-01-to-2026-12-31.csv. Customers are shared by every location. */
  private async send(res: Response, kind: string, q: ExportQuery) {
    const scope = kind === 'customers' ? null : await this.exports.scopeLabel();
    const parts = [kind, scope, q.from ? `from-${q.from}` : null, q.to ? `to-${q.to}` : null].filter(Boolean);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${parts.join('-')}.csv"`);
    res.setHeader('Cache-Control', 'no-store');
  }
}

@Module({ controllers: [ExportsController], providers: [ExportsService] })
export class ExportsModule {}
