import { Module } from '@nestjs/common';
import { LeaguesModule } from '../leagues/leagues.module.js';
import { MatchesModule } from '../matches/matches.module.js';
import { LeaguePredictionsController } from './league-predictions.controller.js';
import { LeaguePredictionsService } from './league-predictions.service.js';

/** Pronostics des membres d'une ligue sur un match, cachés avant le coup d'envoi (R7). */
@Module({
  imports: [LeaguesModule, MatchesModule],
  controllers: [LeaguePredictionsController],
  providers: [LeaguePredictionsService],
})
export class LeaguePredictionsModule {}
