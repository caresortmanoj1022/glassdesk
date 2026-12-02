import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { APP_CONFIG } from '@glassdesk/shared';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const port = env().API_PORT;
  await app.listen(port);
  new Logger('Bootstrap').log(`${APP_CONFIG.name} API listening on http://localhost:${port}`);
}

void bootstrap();
