import { randomUUID } from 'node:crypto';
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { runWithContext } from './request-context';

/** Opens the AsyncLocalStorage context for the whole request; AuthGuard fills in `auth`. */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const header = req.headers['x-request-id'];
    const requestId = typeof header === 'string' && header.length <= 100 ? header : randomUUID();
    res.setHeader('x-request-id', requestId);
    runWithContext(
      { requestId, ip: req.ip, userAgent: req.headers['user-agent']?.slice(0, 500) },
      () => next(),
    );
  }
}
