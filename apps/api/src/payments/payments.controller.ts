import { Body, Controller, Get, HttpCode, Module, Param, Post, Query } from '@nestjs/common';
import {
  paymentApplySchema,
  paymentCreateSchema,
  paymentListQuerySchema,
  paymentVoidSchema,
  type Paginated,
  type PaymentApplyInput,
  type PaymentCreateInput,
  type PaymentDto,
  type PaymentListQuery,
  type PaymentVoidInput,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { QuickBooksModule } from '../quickbooks/quickbooks.controller';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @RequirePermission('invoices.read')
  @Get()
  list(@Query(new ZodValidationPipe(paymentListQuerySchema)) q: PaymentListQuery): Promise<Paginated<PaymentDto>> {
    return this.payments.list(q);
  }

  @RequirePermission('invoices.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<PaymentDto> {
    return this.payments.get(id);
  }

  @RequirePermission('payments.write')
  @Post()
  create(@Body(new ZodValidationPipe(paymentCreateSchema)) body: PaymentCreateInput): Promise<PaymentDto> {
    return this.payments.create(body);
  }

  @RequirePermission('payments.write')
  @Post(':id/apply')
  @HttpCode(200)
  apply(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(paymentApplySchema)) body: PaymentApplyInput): Promise<PaymentDto> {
    return this.payments.apply(id, body);
  }

  @RequirePermission('payments.write')
  @Post(':id/void')
  @HttpCode(200)
  void(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(paymentVoidSchema)) body: PaymentVoidInput): Promise<PaymentDto> {
    return this.payments.void(id, body);
  }
}

@Module({ imports: [AuditModule, QuickBooksModule], controllers: [PaymentsController], providers: [PaymentsService] })
export class PaymentsModule {}
