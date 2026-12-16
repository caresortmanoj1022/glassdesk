import { Body, Controller, Get, Module, Param, Post, Put, Query } from '@nestjs/common';
import {
  stockAdjustmentSchema,
  stockListQuerySchema,
  stockSettingSchema,
  type StockAdjustmentInput,
  type StockItemDetailDto,
  type StockItemDto,
  type StockListQuery,
  type StockSettingInput,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { StockService } from './stock.service';

@Controller('stock')
export class StockController {
  constructor(private readonly stock: StockService) {}

  @RequirePermission('stock.read')
  @Get()
  list(@Query(new ZodValidationPipe(stockListQuerySchema)) q: StockListQuery): Promise<StockItemDto[]> {
    return this.stock.list(q);
  }

  @RequirePermission('stock.read')
  @Get('items/:itemId')
  get(@Param('itemId', UuidPipe) itemId: string): Promise<StockItemDetailDto> {
    return this.stock.get(itemId);
  }

  @RequirePermission('stock.write')
  @Post('adjustments')
  adjust(@Body(new ZodValidationPipe(stockAdjustmentSchema)) body: StockAdjustmentInput): Promise<StockItemDetailDto> {
    return this.stock.adjust(body);
  }

  @RequirePermission('stock.write')
  @Put('items/:itemId/settings')
  setMinimum(@Param('itemId', UuidPipe) itemId: string, @Body(new ZodValidationPipe(stockSettingSchema)) body: StockSettingInput): Promise<StockItemDetailDto> {
    return this.stock.setMinimum(itemId, body);
  }
}

@Module({ imports: [AuditModule], controllers: [StockController], providers: [StockService], exports: [StockService] })
export class StockModule {}
