import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '../generated/prisma/client.js';
import { DEFAULT_DATABASE_URL } from '../config/env.js';

/**
 * Client Prisma unique de l'application (un seul pool de connexions).
 * Couche « Model » : seuls les services l'utilisent, jamais les controllers.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaLibSql({
        url: process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL,
      }),
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
