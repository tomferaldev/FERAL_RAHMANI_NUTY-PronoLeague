import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ClockModule } from './clock/clock.module.js';
import { HealthModule } from './health/health.module.js';
import { LeaguesModule } from './leagues/leagues.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

/**
 * Module racine. Chaque lot fonctionnel (auth, leagues, matches, predictions, standings…)
 * ajoute son module ici, dans sa propre PR.
 */
@Module({
  imports: [PrismaModule, ClockModule, AuthModule, HealthModule, LeaguesModule],
})
export class AppModule {}
