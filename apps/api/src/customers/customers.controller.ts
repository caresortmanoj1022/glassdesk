import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import {
  customerCreateSchema,
  customerListQuerySchema,
  customerUpdateSchema,
  vehicleCreateSchema,
  type CustomerCreateInput,
  type CustomerDto,
  type CustomerHistoryDto,
  type CustomerListQuery,
  type CustomerSummaryDto,
  type CustomerUpdateInput,
  type Paginated,
  type PriceTierOption,
  type VehicleDto,
  type VehicleInput,
} from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { requireAuth } from '../context/request-context';
import { CustomersService } from './customers.service';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @RequirePermission('customers.read')
  @Get()
  list(
    @Query(new ZodValidationPipe(customerListQuerySchema)) q: CustomerListQuery,
  ): Promise<Paginated<CustomerSummaryDto>> {
    const canWrite = requireAuth().permissions.has('customers.write');
    return this.customers.list({ ...q, includeDeleted: q.includeDeleted && canWrite });
  }

  @RequirePermission('customers.read')
  @Get('price-tiers')
  priceTiers(): Promise<PriceTierOption[]> {
    return this.customers.priceTiers();
  }

  @RequirePermission('customers.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<CustomerDto> {
    return this.customers.get(id);
  }

  @RequirePermission('customers.read')
  @Get(':id/history')
  history(@Param('id', UuidPipe) id: string): Promise<CustomerHistoryDto> {
    return this.customers.history(id);
  }

  @RequirePermission('customers.write')
  @Post()
  create(@Body(new ZodValidationPipe(customerCreateSchema)) body: CustomerCreateInput): Promise<CustomerDto> {
    return this.customers.create(body);
  }

  @RequirePermission('customers.write')
  @Patch(':id')
  update(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(customerUpdateSchema)) body: CustomerUpdateInput,
  ): Promise<CustomerDto> {
    return this.customers.update(id, body);
  }

  @RequirePermission('customers.write')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.customers.remove(id);
  }

  @RequirePermission('customers.write')
  @Post(':id/restore')
  @HttpCode(200)
  restore(@Param('id', UuidPipe) id: string): Promise<CustomerDto> {
    return this.customers.restore(id);
  }

  @RequirePermission('customers.write')
  @Post(':id/vehicles')
  addVehicle(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(vehicleCreateSchema)) body: VehicleInput,
  ): Promise<VehicleDto> {
    return this.customers.addVehicle(id, body);
  }

  @RequirePermission('customers.write')
  @Put(':id/vehicles/:vehicleId')
  updateVehicle(
    @Param('id', UuidPipe) id: string,
    @Param('vehicleId', UuidPipe) vehicleId: string,
    @Body(new ZodValidationPipe(vehicleCreateSchema)) body: VehicleInput,
  ): Promise<VehicleDto> {
    return this.customers.updateVehicle(id, vehicleId, body);
  }

  @RequirePermission('customers.write')
  @Delete(':id/vehicles/:vehicleId')
  @HttpCode(204)
  removeVehicle(@Param('id', UuidPipe) id: string, @Param('vehicleId', UuidPipe) vehicleId: string): Promise<void> {
    return this.customers.removeVehicle(id, vehicleId);
  }

  @RequirePermission('customers.write')
  @Post(':id/vehicles/:vehicleId/restore')
  @HttpCode(200)
  restoreVehicle(
    @Param('id', UuidPipe) id: string,
    @Param('vehicleId', UuidPipe) vehicleId: string,
  ): Promise<VehicleDto> {
    return this.customers.restoreVehicle(id, vehicleId);
  }
}
