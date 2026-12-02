import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import {
  locationCreateSchema,
  locationUpdateSchema,
  queryBool,
  type LocationCreateInput,
  type LocationDto,
  type LocationUpdateInput,
} from '@glassdesk/shared';
import { z } from 'zod';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { requireAuth } from '../context/request-context';
import { LocationsService, toLocationDto } from './locations.service';

const listQuery = z.object({ includeDeleted: queryBool });

@Controller('locations')
export class LocationsController {
  constructor(private readonly locations: LocationsService) {}

  @RequirePermission('locations.read')
  @Get()
  list(@Query(new ZodValidationPipe(listQuery)) q: z.infer<typeof listQuery>): Promise<LocationDto[]> {
    const canManage = requireAuth().permissions.has('locations.manage');
    return this.locations.list(q.includeDeleted && canManage);
  }

  @RequirePermission('locations.read')
  @Get(':id')
  async get(@Param('id', UuidPipe) id: string): Promise<LocationDto> {
    return toLocationDto(await this.locations.get(id));
  }

  @RequirePermission('locations.manage')
  @Post()
  create(@Body(new ZodValidationPipe(locationCreateSchema)) body: LocationCreateInput): Promise<LocationDto> {
    return this.locations.create(body);
  }

  @RequirePermission('locations.manage')
  @Patch(':id')
  update(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(locationUpdateSchema)) body: LocationUpdateInput,
  ): Promise<LocationDto> {
    return this.locations.update(id, body);
  }

  @RequirePermission('locations.manage')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.locations.remove(id);
  }

  @RequirePermission('locations.manage')
  @Post(':id/restore')
  @HttpCode(200)
  restore(@Param('id', UuidPipe) id: string): Promise<LocationDto> {
    return this.locations.restore(id);
  }
}
