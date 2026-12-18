import { Injectable } from '@nestjs/common';
import { LeaguesService } from '../leagues/leagues.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  buildStandings,
  type ScoredPrediction,
  type StandingsEntry,
} from './domain/build-standings.js';

@Injectable()
export class StandingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly leagues: LeaguesService,
  ) {}

  /** Classement réservé aux membres (R6) ; points calculés à la lecture, jamais stockés. */
  async getStandings(
    leagueId: number,
    userId: number,
  ): Promise<StandingsEntry[]> {
    await this.leagues.assertMember(leagueId, userId);
    const memberships = await this.prisma.leagueMember.findMany({
      where: { leagueId },
      select: { user: { select: { id: true, username: true } } },
    });
    const members = memberships.map(({ user }) => ({
      userId: user.id,
      username: user.username,
    }));
    const predictions = await this.prisma.prediction.findMany({
      where: {
        user: { memberships: { some: { leagueId } } },
        match: { homeScore: { not: null }, awayScore: { not: null } },
      },
      select: {
        userId: true,
        homeScore: true,
        awayScore: true,
        match: { select: { homeScore: true, awayScore: true } },
      },
    });
    return buildStandings(members, predictions.flatMap(toScoredPrediction));
  }
}

type PredictionRow = {
  userId: number;
  homeScore: number;
  awayScore: number;
  match: { homeScore: number | null; awayScore: number | null };
};

function toScoredPrediction(row: PredictionRow): ScoredPrediction[] {
  const { homeScore, awayScore } = row.match;
  if (homeScore === null || awayScore === null) return [];
  return [
    {
      userId: row.userId,
      prediction: { homeScore: row.homeScore, awayScore: row.awayScore },
      result: { homeScore, awayScore },
    },
  ];
}
