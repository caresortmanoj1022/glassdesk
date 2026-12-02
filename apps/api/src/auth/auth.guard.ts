import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Permission } from '@glassdesk/shared';
import type { Request } from 'express';
import { DEVICE_ONLY, IS_PUBLIC, PERMISSION } from '../common/decorators';
import { env } from '../config/env';
import { currentContext } from '../context/request-context';
import { SessionService } from './session.service';

/** Global guard: resolves the session, fills the request context, checks permissions. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets)) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const token = (req.cookies as Record<string, string | undefined> | undefined)?.[env().SESSION_COOKIE_NAME];
    const auth = token ? await this.sessions.resolve(token) : null;
    if (!auth) throw new UnauthorizedException('Please sign in');

    const ctx = currentContext();
    if (!ctx) throw new Error('Request context missing; is RequestContextMiddleware registered?');
    ctx.auth = auth;

    if (this.reflector.getAllAndOverride<boolean>(DEVICE_ONLY, targets) && auth.role !== 'SHARED_DEVICE') {
      throw new ForbiddenException('Only available on a shared device');
    }
    const permission = this.reflector.getAllAndOverride<Permission | undefined>(PERMISSION, targets);
    if (permission && !auth.permissions.has(permission)) {
      throw new ForbiddenException('You do not have permission to do this');
    }
    return true;
  }
}
