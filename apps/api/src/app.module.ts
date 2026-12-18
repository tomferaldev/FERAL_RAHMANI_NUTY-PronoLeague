import { Module } from '@nestjs/common';
import { ClockModule } from './clock/clock.module.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

/**
 * Module racine. Chaque lot fonctionnel (auth, leagues, matches, predictions, standings…)
 * ajoute son module ici, dans sa propre PR.
 */
@Module({
  imports: [PrismaModule, ClockModule, HealthModule],
})
export class AppModule {}
