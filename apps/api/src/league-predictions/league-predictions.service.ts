import { Injectable } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { LeaguesService } from '../leagues/leagues.service.js';
import { MatchesService } from '../matches/matches.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Score } from '../scoring/domain/scoring.js';
import {
  arePredictionsRevealed,
  withPoints,
  type PredictionWithPoints,
} from './domain/prediction-visibility.js';

export interface LeaguePredictionView extends PredictionWithPoints {
  userId: number;
  username: string;
}

export interface LeagueMatchPredictions {
  matchId: number;
  revealed: boolean;
  result: Score | null;
  predictions: LeaguePredictionView[];
}

@Injectable()
export class LeaguePredictionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly leagues: LeaguesService,
    private readonly matches: MatchesService,
    private readonly clock: ClockService,
  ) {}

  /**
   * R7 : avant le coup d'envoi, la requête ne sélectionne que le pronostic du demandeur ;
   * ensuite, ceux des membres de la ligue (jamais ceux de non-membres).
   */
  async listForMatch(
    leagueId: number,
    matchId: number,
    userId: number,
  ): Promise<LeagueMatchPredictions> {
    await this.leagues.assertMember(leagueId, userId);
    const match = await this.matches.findByIdOrThrow(matchId);
    const revealed = arePredictionsRevealed(this.clock.now(), match.kickoffAt);
    const result =
      match.homeScore !== null && match.awayScore !== null
        ? { homeScore: match.homeScore, awayScore: match.awayScore }
        : null;

    const rows = await this.prisma.prediction.findMany({
      where: {
        matchId,
        user: { memberships: { some: { leagueId } } },
        ...(revealed ? {} : { userId }),
      },
      select: {
        userId: true,
        homeScore: true,
        awayScore: true,
        user: { select: { username: true } },
      },
      orderBy: { userId: 'asc' },
    });

    return {
      matchId,
      revealed,
      result,
      predictions: rows.map((row) => ({
        userId: row.userId,
        username: row.user.username,
        ...withPoints(row, result),
      })),
    };
  }
}
