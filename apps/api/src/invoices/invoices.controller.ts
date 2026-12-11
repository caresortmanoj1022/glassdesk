import { Body, Controller, Get, HttpCode, Module, Param, Post, Query } from '@nestjs/common';
import {
  invoiceCreateSchema,
  invoiceListQuerySchema,
  invoiceVoidSchema,
  type InvoiceCreateInput,
  type InvoiceDto,
  type InvoiceListQuery,
  type InvoiceSummaryDto,
  type InvoiceVoidInput,
  type Paginated,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { SequencesModule } from '../sequences/sequences.module';
import { InvoicesService } from './invoices.service';

@Controller()
export class InvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @RequirePermission('invoices.read')
  @Get('invoices')
  list(@Query(new ZodValidationPipe(invoiceListQuerySchema)) q: InvoiceListQuery): Promise<Paginated<InvoiceSummaryDto>> {
    return this.invoices.list(q);
  }

  @RequirePermission('invoices.read')
  @Get('invoices/:id')
  get(@Param('id', UuidPipe) id: string): Promise<InvoiceDto> {
    return this.invoices.get(id);
  }

  @RequirePermission('invoices.write')
  @Post('jobs/:id/invoice')
  create(@Param('id', UuidPipe) jobId: string, @Body(new ZodValidationPipe(invoiceCreateSchema)) body: InvoiceCreateInput): Promise<InvoiceDto> {
    return this.invoices.createFromJob(jobId, body);
  }

  @RequirePermission('invoices.write')
  @Post('invoices/:id/void')
  @HttpCode(200)
  void(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(invoiceVoidSchema)) body: InvoiceVoidInput): Promise<InvoiceDto> {
    return this.invoices.void(id, body);
  }
}

@Module({
  imports: [AuditModule, SequencesModule],
  controllers: [InvoicesController],
  providers: [InvoicesService],
})
export class InvoicesModule {}
