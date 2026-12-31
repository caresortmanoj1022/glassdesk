import { Body, Controller, Get, HttpCode, Post, Put, Res, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import {
  changePasswordSchema,
  deviceUnlockSchema,
  loginSchema,
  setActiveLocationSchema,
  type ChangePasswordInput,
  type DeviceUnlockInput,
  type DeviceUserOption,
  type LoginInput,
  type MeResponse,
  type SetActiveLocationInput,
} from '@glassdesk/shared';
import type { Response } from 'express';
import { DeviceOnly, Public } from '../common/decorators';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { env } from '../config/env';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: env().LOGIN_RATE_LIMIT, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true }> {
    const { token, expiresAt } = await this.auth.login(body);
    const e = env();
    res.cookie(e.SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: e.COOKIE_SECURE,
      path: '/',
      expires: expiresAt,
    });
    return { ok: true };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Res({ passthrough: true }) res: Response): Promise<{ ok: true }> {
    await this.auth.logout();
    res.clearCookie(env().SESSION_COOKIE_NAME, { path: '/' });
    return { ok: true };
  }

  @Get('me')
  me(): Promise<MeResponse> {
    return this.auth.me();
  }

  @Put('session/location')
  async setLocation(
    @Body(new ZodValidationPipe(setActiveLocationSchema)) body: SetActiveLocationInput,
  ): Promise<MeResponse> {
    await this.auth.setActiveLocation(body.locationId);
    return { ...(await this.auth.me()), activeLocationId: body.locationId };
  }

  @Post('change-password')
  @HttpCode(200)
  async changePassword(
    @Body(new ZodValidationPipe(changePasswordSchema)) body: ChangePasswordInput,
  ): Promise<{ ok: true }> {
    await this.auth.changePassword(body);
    return { ok: true };
  }

  @DeviceOnly()
  @Get('device/users')
  deviceUsers(): Promise<DeviceUserOption[]> {
    return this.auth.deviceUsers();
  }

  @DeviceOnly()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: env().LOGIN_RATE_LIMIT, ttl: 60_000 } })
  @Post('device/unlock')
  @HttpCode(200)
  async unlock(@Body(new ZodValidationPipe(deviceUnlockSchema)) body: DeviceUnlockInput): Promise<{ ok: true }> {
    await this.auth.deviceUnlock(body);
    return { ok: true };
  }

  @DeviceOnly()
  @Post('device/lock')
  @HttpCode(200)
  async lock(): Promise<{ ok: true }> {
    await this.auth.deviceLock();
    return { ok: true };
  }
}
