import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { CLIENT_HEADER } from '@glassdesk/shared';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * CSRF defence for cookie auth: state-changing requests must carry our custom
 * header (cross-site forms cannot set it, and CORS is not enabled), and if an
 * Origin is present it must be the web app.
 */
@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction): void {
    if (SAFE.has(req.method)) return next();
    if (!req.headers[CLIENT_HEADER]) throw new ForbiddenException('Missing client header');
    const origin = req.headers.origin;
    if (origin && origin !== env().WEB_ORIGIN) throw new ForbiddenException('Bad origin');
    next();
  }
}
