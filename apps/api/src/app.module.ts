import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ClockModule } from './clock/clock.module.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

/**
 * Module racine. Chaque lot fonctionnel (auth, leagues, matches, predictions, standings…)
 * ajoute son module ici, dans sa propre PR.
 */
@Module({
  imports: [PrismaModule, ClockModule, AuthModule, AdminModule, HealthModule],
})
export class AppModule {}
