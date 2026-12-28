import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, Put, Query } from '@nestjs/common';
import {
  purchaseOrderCloseSchema,
  purchaseOrderDetailsSchema,
  purchaseOrderListQuerySchema,
  purchaseOrderReceiveSchema,
  purchaseOrderSchema,
  supplierListQuerySchema,
  supplierSchema,
  supplierUpdateSchema,
  type PurchaseOrderCloseInput,
  type PurchaseOrderDetailsInput,
  type PurchaseOrderDto,
  type PurchaseOrderInput,
  type PurchaseOrderListQuery,
  type PurchaseOrderReceiveInput,
  type PurchaseOrderSummaryDto,
  type SupplierDetailDto,
  type SupplierDto,
  type SupplierInput,
  type SupplierListQuery,
  type SupplierUpdateInput,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { SequencesModule } from '../sequences/sequences.module';
import { StockModule } from '../stock/stock.controller';
import { QuickBooksModule } from '../quickbooks/quickbooks.controller';
import { PurchaseOrdersService } from './purchase-orders.service';
import { SuppliersService } from './suppliers.service';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliers: SuppliersService) {}

  @RequirePermission('purchasing.read')
  @Get()
  list(@Query(new ZodValidationPipe(supplierListQuerySchema)) q: SupplierListQuery): Promise<SupplierDto[]> {
    return this.suppliers.list(q);
  }

  @RequirePermission('purchasing.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<SupplierDetailDto> {
    return this.suppliers.get(id);
  }

  @RequirePermission('purchasing.write')
  @Post()
  create(@Body(new ZodValidationPipe(supplierSchema)) body: SupplierInput): Promise<SupplierDetailDto> {
    return this.suppliers.create(body);
  }

  @RequirePermission('purchasing.write')
  @Patch(':id')
  update(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(supplierUpdateSchema)) body: SupplierUpdateInput): Promise<SupplierDetailDto> {
    return this.suppliers.update(id, body);
  }

  @RequirePermission('purchasing.write')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.suppliers.remove(id);
  }

  @RequirePermission('purchasing.write')
  @Post(':id/restore')
  @HttpCode(200)
  restore(@Param('id', UuidPipe) id: string): Promise<SupplierDetailDto> {
    return this.suppliers.restore(id);
  }
}

@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly orders: PurchaseOrdersService) {}

  @RequirePermission('purchasing.read')
  @Get()
  list(@Query(new ZodValidationPipe(purchaseOrderListQuerySchema)) q: PurchaseOrderListQuery): Promise<PurchaseOrderSummaryDto[]> {
    return this.orders.list(q);
  }

  @RequirePermission('purchasing.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<PurchaseOrderDto> {
    return this.orders.get(id);
  }

  @RequirePermission('purchasing.write')
  @Post()
  create(@Body(new ZodValidationPipe(purchaseOrderSchema)) body: PurchaseOrderInput): Promise<PurchaseOrderDto> {
    return this.orders.create(body);
  }

  @RequirePermission('purchasing.write')
  @Put(':id')
  replace(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(purchaseOrderSchema)) body: PurchaseOrderInput): Promise<PurchaseOrderDto> {
    return this.orders.replace(id, body);
  }

  @RequirePermission('purchasing.write')
  @Patch(':id')
  updateDetails(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(purchaseOrderDetailsSchema)) body: PurchaseOrderDetailsInput): Promise<PurchaseOrderDto> {
    return this.orders.updateDetails(id, body);
  }

  @RequirePermission('purchasing.write')
  @Post(':id/place')
  @HttpCode(200)
  place(@Param('id', UuidPipe) id: string): Promise<PurchaseOrderDto> {
    return this.orders.place(id);
  }

  @RequirePermission('purchasing.write')
  @Post(':id/receive')
  @HttpCode(200)
  receive(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(purchaseOrderReceiveSchema)) body: PurchaseOrderReceiveInput): Promise<PurchaseOrderDto> {
    return this.orders.receive(id, body);
  }

  @RequirePermission('purchasing.write')
  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(purchaseOrderCloseSchema)) body: PurchaseOrderCloseInput): Promise<PurchaseOrderDto> {
    return this.orders.cancel(id, body);
  }

  @RequirePermission('purchasing.write')
  @Post(':id/close')
  @HttpCode(200)
  close(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(purchaseOrderCloseSchema)) body: PurchaseOrderCloseInput): Promise<PurchaseOrderDto> {
    return this.orders.close(id, body);
  }
}

@Module({
  imports: [AuditModule, SequencesModule, StockModule, QuickBooksModule],
  controllers: [SuppliersController, PurchaseOrdersController],
  providers: [SuppliersService, PurchaseOrdersService],
  exports: [PurchaseOrdersService],
})
export class PurchasingModule {}
