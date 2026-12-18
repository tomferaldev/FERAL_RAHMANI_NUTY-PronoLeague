import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import {
  LeaguePredictionsService,
  type LeagueMatchPredictions,
} from './league-predictions.service.js';

@Controller('leagues')
export class LeaguePredictionsController {
  constructor(private readonly predictions: LeaguePredictionsService) {}

  @Get(':id/matches/:matchId/predictions')
  list(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) leagueId: number,
    @Param('matchId', ParseIntPipe) matchId: number,
  ): Promise<LeagueMatchPredictions> {
    return this.predictions.listForMatch(leagueId, matchId, user.id);
  }
}
