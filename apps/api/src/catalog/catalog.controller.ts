import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, Query } from '@nestjs/common';
import {
  catalogItemCreateSchema,
  catalogItemUpdateSchema,
  catalogListQuerySchema,
  disclaimerCreateSchema,
  disclaimerUpdateSchema,
  priceTierCreateSchema,
  priceTierUpdateSchema,
  queryBool,
  taxRateCreateSchema,
  taxRateUpdateSchema,
  type CatalogItemCreateInput,
  type CatalogItemDto,
  type CatalogItemUpdateInput,
  type CatalogListQuery,
  type DisclaimerCreateInput,
  type DisclaimerDto,
  type DisclaimerUpdateInput,
  type Paginated,
  type PriceTierCreateInput,
  type PriceTierDto,
  type PriceTierUpdateInput,
  type TaxRateCreateInput,
  type TaxRateDto,
  type TaxRateUpdateInput,
} from '@glassdesk/shared';
import { AuditModule } from '../audit/audit.module';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { requireAuth } from '../context/request-context';
import { CatalogService } from './catalog.service';

/** Deleted records are listed only for people who can restore them. */
function canManage(): boolean {
  return requireAuth().permissions.has('catalog.manage');
}

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  // ───────────── Items

  @RequirePermission('catalog.read')
  @Get('items')
  listItems(@Query(new ZodValidationPipe(catalogListQuerySchema)) q: CatalogListQuery): Promise<Paginated<CatalogItemDto>> {
    return this.catalog.listItems({ ...q, includeDeleted: q.includeDeleted && canManage() });
  }

  @RequirePermission('catalog.read')
  @Get('items/:id')
  getItem(@Param('id', UuidPipe) id: string): Promise<CatalogItemDto> {
    return this.catalog.getItem(id);
  }

  @RequirePermission('catalog.manage')
  @Post('items')
  createItem(@Body(new ZodValidationPipe(catalogItemCreateSchema)) body: CatalogItemCreateInput): Promise<CatalogItemDto> {
    return this.catalog.createItem(body);
  }

  @RequirePermission('catalog.manage')
  @Patch('items/:id')
  updateItem(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(catalogItemUpdateSchema)) body: CatalogItemUpdateInput,
  ): Promise<CatalogItemDto> {
    return this.catalog.updateItem(id, body);
  }

  @RequirePermission('catalog.manage')
  @Delete('items/:id')
  @HttpCode(204)
  removeItem(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.catalog.removeItem(id);
  }

  @RequirePermission('catalog.manage')
  @Post('items/:id/restore')
  @HttpCode(200)
  restoreItem(@Param('id', UuidPipe) id: string): Promise<CatalogItemDto> {
    return this.catalog.restoreItem(id);
  }

  // ───────────── Price levels

  @RequirePermission('catalog.read')
  @Get('price-tiers')
  listTiers(@Query('includeDeleted', new ZodValidationPipe(queryBool)) includeDeleted: boolean): Promise<PriceTierDto[]> {
    return this.catalog.listTiers(includeDeleted && canManage());
  }

  @RequirePermission('catalog.manage')
  @Post('price-tiers')
  createTier(@Body(new ZodValidationPipe(priceTierCreateSchema)) body: PriceTierCreateInput): Promise<PriceTierDto> {
    return this.catalog.createTier(body);
  }

  @RequirePermission('catalog.manage')
  @Patch('price-tiers/:id')
  updateTier(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(priceTierUpdateSchema)) body: PriceTierUpdateInput,
  ): Promise<PriceTierDto> {
    return this.catalog.updateTier(id, body);
  }

  @RequirePermission('catalog.manage')
  @Delete('price-tiers/:id')
  @HttpCode(204)
  removeTier(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.catalog.removeTier(id);
  }

  @RequirePermission('catalog.manage')
  @Post('price-tiers/:id/restore')
  @HttpCode(200)
  restoreTier(@Param('id', UuidPipe) id: string): Promise<PriceTierDto> {
    return this.catalog.restoreTier(id);
  }

  // ───────────── Tax rates

  @RequirePermission('catalog.read')
  @Get('tax-rates')
  listTaxRates(): Promise<TaxRateDto[]> {
    return this.catalog.listTaxRates();
  }

  @RequirePermission('catalog.manage')
  @Post('tax-rates')
  createTaxRate(@Body(new ZodValidationPipe(taxRateCreateSchema)) body: TaxRateCreateInput): Promise<TaxRateDto> {
    return this.catalog.createTaxRate(body);
  }

  @RequirePermission('catalog.manage')
  @Patch('tax-rates/:id')
  updateTaxRate(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(taxRateUpdateSchema)) body: TaxRateUpdateInput,
  ): Promise<TaxRateDto> {
    return this.catalog.updateTaxRate(id, body);
  }

  // ───────────── Disclaimers

  @RequirePermission('catalog.read')
  @Get('disclaimers')
  listDisclaimers(@Query('includeDeleted', new ZodValidationPipe(queryBool)) includeDeleted: boolean): Promise<DisclaimerDto[]> {
    return this.catalog.listDisclaimers(includeDeleted && canManage());
  }

  @RequirePermission('catalog.manage')
  @Post('disclaimers')
  createDisclaimer(@Body(new ZodValidationPipe(disclaimerCreateSchema)) body: DisclaimerCreateInput): Promise<DisclaimerDto> {
    return this.catalog.createDisclaimer(body);
  }

  @RequirePermission('catalog.manage')
  @Patch('disclaimers/:id')
  updateDisclaimer(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(disclaimerUpdateSchema)) body: DisclaimerUpdateInput,
  ): Promise<DisclaimerDto> {
    return this.catalog.updateDisclaimer(id, body);
  }

  @RequirePermission('catalog.manage')
  @Delete('disclaimers/:id')
  @HttpCode(204)
  removeDisclaimer(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.catalog.removeDisclaimer(id);
  }

  @RequirePermission('catalog.manage')
  @Post('disclaimers/:id/restore')
  @HttpCode(200)
  restoreDisclaimer(@Param('id', UuidPipe) id: string): Promise<DisclaimerDto> {
    return this.catalog.restoreDisclaimer(id);
  }
}

@Module({ imports: [AuditModule], controllers: [CatalogController], providers: [CatalogService], exports: [CatalogService] })
export class CatalogModule {}
