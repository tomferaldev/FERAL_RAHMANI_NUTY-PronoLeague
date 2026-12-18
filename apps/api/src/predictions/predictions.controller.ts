import { Body, Controller, Param, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import type { MatchView } from '../matches/matches.service.js';
import { SubmitPredictionDto } from './dto/submit-prediction.dto.js';
import { PredictionsService } from './predictions.service.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';

/** Routes sous /api/matches, à côté de MatchesController (aucune collision : seul ce controller déclare un PUT). */
@Controller('matches')
export class PredictionsController {
  constructor(private readonly predictions: PredictionsService) {}

  @Put(':matchId/prediction')
  submit(
    @CurrentUser() user: AuthUser,
    @Param('matchId', ParseIdPipe) matchId: number,
    @Body() body: SubmitPredictionDto,
  ): Promise<MatchView> {
    return this.predictions.submit(user.id, matchId, body);
  }
}
