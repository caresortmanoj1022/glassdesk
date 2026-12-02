import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import {
  listUsersQuerySchema,
  resetPasswordSchema,
  setPinSchema,
  userCreateSchema,
  userLocationsSchema,
  userUpdateSchema,
  type ListUsersQuery,
  type ResetPasswordInput,
  type SetPinInput,
  type UserCreateInput,
  type UserDto,
  type UserLocationsInput,
  type UserUpdateInput,
} from '@glassdesk/shared';
import { RequirePermission } from '../common/decorators';
import { UuidPipe } from '../common/uuid.pipe';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @RequirePermission('users.read')
  @Get()
  list(@Query(new ZodValidationPipe(listUsersQuerySchema)) q: ListUsersQuery): Promise<UserDto[]> {
    return this.users.list(q);
  }

  @RequirePermission('users.read')
  @Get(':id')
  get(@Param('id', UuidPipe) id: string): Promise<UserDto> {
    return this.users.get(id);
  }

  @RequirePermission('users.manage')
  @Post()
  create(@Body(new ZodValidationPipe(userCreateSchema)) body: UserCreateInput): Promise<UserDto> {
    return this.users.create(body);
  }

  @RequirePermission('users.manage')
  @Patch(':id')
  update(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(userUpdateSchema)) body: UserUpdateInput,
  ): Promise<UserDto> {
    return this.users.update(id, body);
  }

  @RequirePermission('users.manage')
  @Put(':id/locations')
  setLocations(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(userLocationsSchema)) body: UserLocationsInput,
  ): Promise<UserDto> {
    return this.users.setLocations(id, body.locationIds);
  }

  @RequirePermission('users.manage')
  @Post(':id/reset-password')
  @HttpCode(200)
  async resetPassword(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
  ): Promise<{ ok: true }> {
    await this.users.resetPassword(id, body.newPassword);
    return { ok: true };
  }

  @RequirePermission('users.manage')
  @Put(':id/pin')
  async setPin(
    @Param('id', UuidPipe) id: string,
    @Body(new ZodValidationPipe(setPinSchema)) body: SetPinInput,
  ): Promise<{ ok: true }> {
    await this.users.setPin(id, body.pin);
    return { ok: true };
  }

  @RequirePermission('users.manage')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', UuidPipe) id: string): Promise<void> {
    return this.users.remove(id);
  }

  @RequirePermission('users.manage')
  @Post(':id/restore')
  @HttpCode(200)
  restore(@Param('id', UuidPipe) id: string): Promise<UserDto> {
    return this.users.restore(id);
  }
}
