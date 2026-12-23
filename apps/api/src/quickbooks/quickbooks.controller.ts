import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Module,
  Param,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import {
  quickBooksConnectSchema,
  quickBooksLocationMapSchema,
  quickBooksModeUpdateSchema,
  type QuickBooksConnectInput,
  type QuickBooksConnectStartDto,
  type QuickBooksLocationMapInput,
  type QuickBooksLocationOptionDto,
  type QuickBooksModeUpdateInput,
  type QuickBooksStatusDto,
} from '@glassdesk/shared';
import type { Response } from 'express';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { QuickBooksClient, QuickBooksHttp } from './quickbooks.client';
import { QuickBooksService, type CallbackQuery } from './quickbooks.service';

@Controller('quickbooks')
export class QuickBooksController {
  constructor(private readonly quickbooks: QuickBooksService) {}

  @RequirePermission('quickbooks.manage')
  @Get()
  status(): Promise<QuickBooksStatusDto> {
    return this.quickbooks.status();
  }

  @RequirePermission('quickbooks.manage')
  @Put('mode')
  setMode(
    @Body(new ZodValidationPipe(quickBooksModeUpdateSchema)) body: QuickBooksModeUpdateInput,
  ): Promise<QuickBooksStatusDto> {
    return this.quickbooks.setMode(body);
  }

  @RequirePermission('quickbooks.manage')
  @Post('connect')
  @HttpCode(200)
  connect(
    @Body(new ZodValidationPipe(quickBooksConnectSchema)) body: QuickBooksConnectInput,
  ): Promise<QuickBooksConnectStartDto> {
    return this.quickbooks.startConnect(body);
  }

  /** Intuit redirects the browser here (through the web app's /api rewrite, so the session cookie comes along). */
  @RequirePermission('quickbooks.manage')
  @Get('callback')
  async callback(@Query() query: CallbackQuery, @Res() res: Response): Promise<void> {
    const pick = (v: unknown) => (typeof v === 'string' ? v : undefined);
    const next = await this.quickbooks.callback({
      code: pick(query.code),
      state: pick(query.state),
      realmId: pick(query.realmId),
      error: pick(query.error),
    });
    res.redirect(302, next);
  }

  @RequirePermission('quickbooks.manage')
  @Delete('connections/:id')
  @HttpCode(204)
  disconnect(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.quickbooks.disconnect(id);
  }

  @RequirePermission('quickbooks.manage')
  @Get('locations')
  locations(): Promise<QuickBooksLocationOptionDto[]> {
    return this.quickbooks.quickBooksLocations();
  }

  @RequirePermission('quickbooks.manage')
  @Put('shops/:id')
  mapShop(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(quickBooksLocationMapSchema)) body: QuickBooksLocationMapInput,
  ): Promise<QuickBooksStatusDto> {
    return this.quickbooks.mapShop(id, body);
  }
}

@Module({
  imports: [AuditModule],
  controllers: [QuickBooksController],
  providers: [QuickBooksHttp, QuickBooksClient, QuickBooksService],
  exports: [QuickBooksClient, QuickBooksService],
})
export class QuickBooksModule {}
