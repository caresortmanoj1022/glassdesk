import { Body, Controller, Get, Header, HttpCode, Module, Param, Post, Query, StreamableFile } from '@nestjs/common';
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
import { QuickBooksModule } from '../quickbooks/quickbooks.controller';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { SequencesModule } from '../sequences/sequences.module';
import { clientLogo, invoicePdfFileName, renderInvoicePdf } from './invoice-pdf';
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

  /** The invoice as a PDF file. Same access as viewing it: the scoped lookup hides other locations' invoices. */
  @RequirePermission('invoices.read')
  @Get('invoices/:id/pdf')
  @Header('Cache-Control', 'no-store')
  async pdf(@Param('id', UuidPipe) id: string): Promise<StreamableFile> {
    const inv = await this.invoices.get(id);
    const file = await renderInvoicePdf(inv, clientLogo());
    return new StreamableFile(file, {
      type: 'application/pdf',
      disposition: `attachment; filename="${invoicePdfFileName(inv)}"`,
      length: file.length,
    });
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
  imports: [AuditModule, SequencesModule, QuickBooksModule],
  controllers: [InvoicesController],
  providers: [InvoicesService],
})
export class InvoicesModule {}
