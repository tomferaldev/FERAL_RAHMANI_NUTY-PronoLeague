import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { computePoints, type Score } from '../scoring/domain/scoring.js';
import {
  isBeforeKickoff,
  matchStatus,
  type MatchStatus,
} from './domain/match-status.js';
import type { CreateMatchDto } from './dto/create-match.dto.js';
import type { SetResultDto } from './dto/set-result.dto.js';

/** Match tel que renvoyé à l'administrateur après création. */
export interface MatchRecord {
  id: number;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: Date;
  homeScore: number | null;
  awayScore: number | null;
}

/** Match vu par un joueur : sans aucun pronostic d'un autre joueur (R7). */
export interface MatchView {
  id: number;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: Date;
  status: MatchStatus;
  result: Score | null;
  myPrediction: Score | null;
  myPoints: number | null;
}

interface MatchWithMyPrediction extends MatchRecord {
  predictions: Score[];
}

@Injectable()
export class MatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: ClockService,
  ) {}

  async create(input: CreateMatchDto): Promise<MatchRecord> {
    if (input.homeTeam.toLowerCase() === input.awayTeam.toLowerCase()) {
      throw new BadRequestException(
        'Les deux équipes doivent être différentes',
      );
    }
    return this.prisma.match.create({
      data: {
        homeTeam: input.homeTeam,
        awayTeam: input.awayTeam,
        kickoffAt: new Date(input.kickoffAt),
      },
    });
  }

  /**
   * Saisie (ou correction) du résultat final. Refusée tant que le coup d'envoi n'est pas atteint (409).
   * Les points ne sont pas stockés : ils sont recalculés à la lecture.
   */
  async setResult(id: number, result: SetResultDto): Promise<MatchRecord> {
    const match = await this.findByIdOrThrow(id);
    if (isBeforeKickoff(this.clock.now(), match.kickoffAt)) {
      throw new ConflictException("Le match n'a pas encore commencé");
    }
    return this.prisma.match.update({
      where: { id },
      data: { homeScore: result.homeScore, awayScore: result.awayScore },
    });
  }

  /** Tous les matchs, du plus proche au plus lointain, avec le seul pronostic de `userId`. */
  async listForUser(userId: number): Promise<MatchView[]> {
    const matches = await this.prisma.match.findMany({
      orderBy: [{ kickoffAt: 'asc' }, { id: 'asc' }],
      include: this.ownPredictionOnly(userId),
    });
    const now = this.clock.now();
    return matches.map((match) => this.toView(match, now));
  }

  async getForUser(id: number, userId: number): Promise<MatchView> {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: this.ownPredictionOnly(userId),
    });
    if (!match) {
      throw new NotFoundException('Match introuvable');
    }
    return this.toView(match, this.clock.now());
  }

  /** Réutilisé par les pronostics (#5) et la saisie du résultat (#6). */
  async findByIdOrThrow(id: number): Promise<MatchRecord> {
    const match = await this.prisma.match.findUnique({ where: { id } });
    if (!match) {
      throw new NotFoundException('Match introuvable');
    }
    return match;
  }

  /** R7 : on ne charge QUE le pronostic du joueur connecté. */
  private ownPredictionOnly(userId: number) {
    return {
      predictions: {
        where: { userId },
        select: { homeScore: true, awayScore: true },
      },
    } as const;
  }

  private toView(match: MatchWithMyPrediction, now: Date): MatchView {
    const result = this.resultOf(match);
    const [prediction] = match.predictions;
    const myPrediction = prediction
      ? { homeScore: prediction.homeScore, awayScore: prediction.awayScore }
      : null;
    return {
      id: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      kickoffAt: match.kickoffAt,
      status: matchStatus(now, match),
      result,
      myPrediction,
      myPoints:
        result && myPrediction ? computePoints(myPrediction, result) : null,
    };
  }

  private resultOf(match: MatchRecord): Score | null {
    if (match.homeScore === null || match.awayScore === null) {
      return null;
    }
    return { homeScore: match.homeScore, awayScore: match.awayScore };
  }
}
