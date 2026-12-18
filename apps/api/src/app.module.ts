import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ClockModule } from './clock/clock.module.js';
import { HealthModule } from './health/health.module.js';
import { LeaguePredictionsModule } from './league-predictions/league-predictions.module.js';
import { LeaguesModule } from './leagues/leagues.module.js';
import { MatchesModule } from './matches/matches.module.js';
import { PredictionsModule } from './predictions/predictions.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { StandingsModule } from './standings/standings.module.js';

/**
 * Module racine. Chaque fonctionnalité (auth, admin, leagues, matches, predictions…)
 * ajoute son module ici, une ligne par module, dans sa propre PR.
 */
@Module({
  imports: [
    PrismaModule,
    ClockModule,
    AuthModule,
    AdminModule,
    HealthModule,
    LeaguesModule,
    LeaguePredictionsModule,
    MatchesModule,
    PredictionsModule,
    StandingsModule,
  ],
})
export class AppModule {}
