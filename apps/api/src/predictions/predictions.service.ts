import { ForbiddenException, Injectable } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { MatchesService, type MatchView } from '../matches/matches.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Score } from '../scoring/domain/scoring.js';
import { canSubmitPrediction } from './domain/can-submit-prediction.js';

export const PREDICTIONS_CLOSED_MESSAGE =
  "Le coup d'envoi est passé : les pronostics sont fermés";

@Injectable()
export class PredictionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: ClockService,
    private readonly matches: MatchesService,
  ) {}

  /**
   * Crée ou modifie LE pronostic de `userId` sur `matchId` (R5 : upsert sur la clé unique),
   * seulement strictement avant le coup d'envoi (R4). `userId` vient toujours du jeton.
   */
  async submit(
    userId: number,
    matchId: number,
    score: Score,
  ): Promise<MatchView> {
    const match = await this.matches.findByIdOrThrow(matchId);
    if (!canSubmitPrediction(this.clock.now(), match.kickoffAt)) {
      throw new ForbiddenException(PREDICTIONS_CLOSED_MESSAGE);
    }
    const values = { homeScore: score.homeScore, awayScore: score.awayScore };
    await this.prisma.prediction.upsert({
      where: { userId_matchId: { userId, matchId } },
      create: { userId, matchId, ...values },
      update: values,
    });
    return this.matches.getForUser(matchId, userId);
  }
}
