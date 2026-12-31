import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { CLIENT_HEADER } from '@glassdesk/shared';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { nodeOffsetMinutes } from '../src/health/clock-check';
import { PrismaService } from '../src/prisma/prisma.service';
import { PASSWORD } from './fixtures';

export async function createApp(): Promise<{ app: INestApplication; prisma: PrismaService }> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: ['error'] });
  configureApp(app);
  await app.init();
  return { app, prisma: app.get(PrismaService) };
}

/** A logged-in (or anonymous) client that keeps its cookie and sends the CSRF header. */
export class Client {
  readonly agent: ReturnType<typeof request.agent>;
  cookie: string | undefined;

  constructor(app: INestApplication) {
    this.agent = request.agent(app.getHttpServer());
  }

  get(url: string) {
    return this.agent.get(url);
  }
  post(url: string, body?: object) {
    return this.agent.post(url).set(CLIENT_HEADER, 'test').send(body);
  }
  patch(url: string, body?: object) {
    return this.agent.patch(url).set(CLIENT_HEADER, 'test').send(body);
  }
  put(url: string, body?: object) {
    return this.agent.put(url).set(CLIENT_HEADER, 'test').send(body);
  }
  delete(url: string) {
    return this.agent.delete(url).set(CLIENT_HEADER, 'test');
  }

  async login(email: string, password = PASSWORD): Promise<this> {
    const res = await this.post('/auth/login', { email, password });
    if (res.status !== 200) throw new Error(`login ${email} failed: ${res.status} ${JSON.stringify(res.body)}`);
    const setCookie = res.headers['set-cookie'] as unknown as string[] | undefined;
    this.cookie = setCookie?.[0];
    return this;
  }
}

export async function loginAs(app: INestApplication, email: string): Promise<Client> {
  return new Client(app).login(email);
}

/**
 * The instant of a wall-clock time in Alberta, by this Node's time zone rules (the same rules
 * the API uses). Tests use it instead of a fixed offset, because Alberta's offset changed:
 * it stays on UTC-6 all year from November 2026.
 */
export function albertaTime(day: string, time = '00:00'): Date {
  const wall = Date.parse(`${day}T${time}:00Z`);
  let utc = wall - nodeOffsetMinutes('America/Edmonton', new Date(wall)) * 60_000;
  utc = wall - nodeOffsetMinutes('America/Edmonton', new Date(utc)) * 60_000;
  return new Date(utc);
}
