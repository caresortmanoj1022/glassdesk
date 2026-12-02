import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';
import { LocationScopeError } from '../prisma/location-scope';

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const { status, body } = this.toResponse(exception);
    if (status >= 500) this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    res.status(status).json(body);
  }

  private toResponse(e: unknown): { status: number; body: Record<string, unknown> } {
    if (e instanceof HttpException) {
      const r = e.getResponse();
      const body = typeof r === 'string' ? { message: r } : (r as Record<string, unknown>);
      return { status: e.getStatus(), body: { statusCode: e.getStatus(), ...body } };
    }
    if (e instanceof LocationScopeError) {
      return { status: 403, body: { statusCode: 403, message: 'You do not have access to this location' } };
    }
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2025') return { status: 404, body: { statusCode: 404, message: 'Not found' } };
      if (e.code === 'P2002') {
        return { status: 409, body: { statusCode: 409, message: 'A record with these details already exists' } };
      }
    }
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: { statusCode: 500, message: 'Something went wrong' },
    };
  }
}
