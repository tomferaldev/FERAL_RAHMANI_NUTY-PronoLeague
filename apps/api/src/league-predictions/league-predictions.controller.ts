import { Controller, Get, Param } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import {
  LeaguePredictionsService,
  type LeagueMatchPredictions,
} from './league-predictions.service.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';

@Controller('leagues')
export class LeaguePredictionsController {
  constructor(private readonly predictions: LeaguePredictionsService) {}

  @Get(':id/matches/:matchId/predictions')
  list(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) leagueId: number,
    @Param('matchId', ParseIdPipe) matchId: number,
  ): Promise<LeagueMatchPredictions> {
    return this.predictions.listForMatch(leagueId, matchId, user.id);
  }
}
