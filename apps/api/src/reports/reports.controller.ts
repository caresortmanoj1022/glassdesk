import { Controller, Get, Module, Query } from '@nestjs/common';
import { salesReportQuerySchema, type SalesReportDto, type SalesReportQuery, type StockValueReportDto, type UnpaidReportDto } from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @RequirePermission('reports.read')
  @Get('sales')
  sales(@Query(new ZodValidationPipe(salesReportQuerySchema)) q: SalesReportQuery): Promise<SalesReportDto> {
    return this.reports.sales(q);
  }

  @RequirePermission('reports.read')
  @Get('unpaid')
  unpaid(): Promise<UnpaidReportDto> {
    return this.reports.unpaid();
  }

  @RequirePermission('reports.read')
  @Get('stock-value')
  stockValue(): Promise<StockValueReportDto> {
    return this.reports.stockValue();
  }
}

@Module({ controllers: [ReportsController], providers: [ReportsService] })
export class ReportsModule {}
