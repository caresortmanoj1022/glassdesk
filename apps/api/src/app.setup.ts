import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';

/** Shared by main.ts and the integration tests. */
export function configureApp(app: INestApplication): void {
  const express = app as NestExpressApplication;
  // The web app proxies /api to us; trust the first proxy for req.ip.
  express.set('trust proxy', 1);
  express.disable('x-powered-by');
  app.use(cookieParser());
  app.enableShutdownHooks();
}
