import { Module } from '@nestjs/common';
import { MatchesModule } from '../matches/matches.module.js';
import { PredictionsController } from './predictions.controller.js';
import { PredictionsService } from './predictions.service.js';

/** Pronostics : saisie et modification jusqu'au coup d'envoi (R4, R5). */
@Module({
  imports: [MatchesModule],
  controllers: [PredictionsController],
  providers: [PredictionsService],
})
export class PredictionsModule {}
