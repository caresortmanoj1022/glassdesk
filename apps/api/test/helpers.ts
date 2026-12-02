import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { CLIENT_HEADER } from '@glassdesk/shared';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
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
