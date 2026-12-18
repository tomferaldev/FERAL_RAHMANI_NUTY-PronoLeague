import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { ClockService } from '../clock/clock.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { generateInviteCode } from './domain/invite-code.js';

/** Nombre d'essais avant d'abandonner si le code tiré existe déjà (collision très improbable). */
export const INVITE_CODE_MAX_ATTEMPTS = 5;

const UNIQUE_CONSTRAINT_VIOLATION = 'P2002';

/** Colonnes d'une ligue renvoyées au client. */
const LEAGUE_FIELDS = {
  id: true,
  name: true,
  inviteCode: true,
  ownerId: true,
  createdAt: true,
} as const;

export interface League {
  id: number;
  name: string;
  inviteCode: string;
  ownerId: number;
  createdAt: Date;
}

export interface LeagueWithMemberCount extends League {
  memberCount: number;
}

export interface LeagueMemberSummary {
  id: number;
  username: string;
}

export interface LeagueDetail extends League {
  members: LeagueMemberSummary[];
}

@Injectable()
export class LeaguesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: ClockService,
  ) {}

  /** Crée la ligue et y inscrit son créateur dans la même écriture (atomique). */
  async create(ownerId: number, name: string): Promise<League> {
    const now = this.clock.now();
    for (let attempt = 1; attempt <= INVITE_CODE_MAX_ATTEMPTS; attempt++) {
      try {
        return await this.prisma.league.create({
          data: {
            name,
            inviteCode: generateInviteCode(),
            ownerId,
            createdAt: now,
            members: { create: { userId: ownerId, joinedAt: now } },
          },
          select: LEAGUE_FIELDS,
        });
      } catch (error) {
        // L'unicité du code est garantie par la base : en cas de collision, on retire un code.
        if (!isUniqueViolation(error)) throw error;
      }
    }
    throw new InternalServerErrorException(
      "Impossible de générer un code d'invitation unique, réessayez",
    );
  }

  /** Rejoint par code ; déjà membre = no-op (idempotent). */
  async join(userId: number, inviteCode: string): Promise<League> {
    const league = await this.prisma.league.findUnique({
      where: { inviteCode },
      select: LEAGUE_FIELDS,
    });
    if (!league) {
      throw new NotFoundException(
        "Aucune ligue ne correspond à ce code d'invitation",
      );
    }
    await this.prisma.leagueMember.upsert({
      where: { leagueId_userId: { leagueId: league.id, userId } },
      create: { leagueId: league.id, userId, joinedAt: this.clock.now() },
      update: {},
    });
    return league;
  }

  async listForUser(userId: number): Promise<LeagueWithMemberCount[]> {
    const leagues = await this.prisma.league.findMany({
      where: { members: { some: { userId } } },
      select: { ...LEAGUE_FIELDS, _count: { select: { members: true } } },
      orderBy: { id: 'asc' },
    });
    return leagues.map(({ _count, ...league }) => ({
      ...league,
      memberCount: _count.members,
    }));
  }

  async getDetail(leagueId: number, userId: number): Promise<LeagueDetail> {
    const league = await this.assertMember(leagueId, userId);
    const memberships = await this.prisma.leagueMember.findMany({
      where: { leagueId },
      select: { user: { select: { id: true, username: true } } },
      orderBy: [{ joinedAt: 'asc' }, { userId: 'asc' }],
    });
    return { ...league, members: memberships.map(({ user }) => user) };
  }

  /**
   * Garde réutilisable (classement, pronostics des autres…) : renvoie la ligue
   * si `userId` en est membre ; 404 si elle n'existe pas, 403 sinon.
   */
  async assertMember(leagueId: number, userId: number): Promise<League> {
    const league = await this.prisma.league.findUnique({
      where: { id: leagueId },
      select: LEAGUE_FIELDS,
    });
    if (!league) {
      throw new NotFoundException("Cette ligue n'existe pas");
    }
    const membership = await this.prisma.leagueMember.findUnique({
      where: { leagueId_userId: { leagueId, userId } },
    });
    if (!membership) {
      throw new ForbiddenException('Vous ne faites pas partie de cette ligue');
    }
    return league;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_VIOLATION
  );
}
