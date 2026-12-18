import { copyFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import { ClockService } from '../../src/clock/clock.service.js';
import { configureApp } from '../../src/app.setup.js';
import { PrismaService } from '../../src/prisma/prisma.service.js';
import { FixedClock } from './fixed-clock.js';
import { TEMPLATE_DB, TEST_DB_DIR } from './global-setup.js';

export interface TestApp {
  app: INestApplication;
  clock: FixedClock;
  prisma: PrismaService;
  close: () => Promise<void>;
}

/**
 * Démarre la VRAIE application (mêmes modules, mêmes pipes que main.ts)
 * sur une base SQLite neuve et isolée, avec une horloge fixe.
 * Les tests appellent ensuite l'API avec supertest : request(app.getHttpServer()).
 */
export async function createTestApp(
  now: string | Date = '2026-01-01T12:00:00Z',
): Promise<TestApp> {
  const dbFile = resolve(TEST_DB_DIR, `${randomUUID()}.db`);
  copyFileSync(TEMPLATE_DB, dbFile);
  process.env.DATABASE_URL = `file:${dbFile}`;

  const clock = new FixedClock(now);
  const { AppModule } = await import('../../src/app.module.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(ClockService)
    .useValue(clock)
    .overrideProvider(PasswordHasher) // hash scrypt moins coûteux : tests rapides
    .useValue(new PasswordHasher({ logN: 10 }))
    .compile();

  const app = configureApp(moduleRef.createNestApplication());
  await app.init();

  return {
    app,
    clock,
    prisma: app.get(PrismaService),
    close: () => app.close(),
  };
}
