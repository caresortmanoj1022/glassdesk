import { Body, Controller, Get, HttpCode, Module, Param, Post, Put, Query } from '@nestjs/common';
import {
  stockAdjustmentSchema,
  stockCountCreateSchema,
  stockCountLinesSchema,
  stockCountListQuerySchema,
  type StockCountCreateInput,
  type StockCountDto,
  type StockCountLinesInput,
  type StockCountListQuery,
  type StockCountSummaryDto,
  stockListQuerySchema,
  stockSettingSchema,
  stockTransferSchema,
  type StockTransferDto,
  type StockTransferInput,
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
import { StockCountsService } from './stock-counts.service';
import { StockTransfersService } from './stock-transfers.service';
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

@Controller('stock/counts')
export class StockCountsController {
  constructor(private readonly counts: StockCountsService) {}

  @RequirePermission('stock.read')
  @Get()
  list(@Query(new ZodValidationPipe(stockCountListQuerySchema)) q: StockCountListQuery): Promise<StockCountSummaryDto[]> {
    return this.counts.list(q);
  }

  @RequirePermission('stock.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<StockCountDto> {
    return this.counts.get(id);
  }

  @RequirePermission('stock.write')
  @Post()
  create(@Body(new ZodValidationPipe(stockCountCreateSchema)) body: StockCountCreateInput): Promise<StockCountDto> {
    return this.counts.create(body);
  }

  @RequirePermission('stock.write')
  @Put(':id/lines')
  saveLines(@Param('id', UuidPipe) id: string, @Body(new ZodValidationPipe(stockCountLinesSchema)) body: StockCountLinesInput): Promise<StockCountDto> {
    return this.counts.saveLines(id, body);
  }

  @RequirePermission('stock.write')
  @Post(':id/post')
  @HttpCode(200)
  post(@Param('id', UuidPipe) id: string): Promise<StockCountDto> {
    return this.counts.post(id);
  }

  @RequirePermission('stock.write')
  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@Param('id', UuidPipe) id: string): Promise<StockCountDto> {
    return this.counts.cancel(id);
  }
}

@Controller('stock/transfers')
export class StockTransfersController {
  constructor(private readonly transfers: StockTransfersService) {}

  @RequirePermission('stock.read')
  @Get()
  list(): Promise<StockTransferDto[]> {
    return this.transfers.list();
  }

  @RequirePermission('stock.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<StockTransferDto> {
    return this.transfers.get(id);
  }

  @RequirePermission('stock.write')
  @Post()
  create(@Body(new ZodValidationPipe(stockTransferSchema)) body: StockTransferInput): Promise<StockTransferDto> {
    return this.transfers.create(body);
  }
}

@Module({
  imports: [AuditModule],
  controllers: [StockController, StockCountsController, StockTransfersController],
  providers: [StockService, StockCountsService, StockTransfersService],
  exports: [StockService],
})
export class StockModule {}
