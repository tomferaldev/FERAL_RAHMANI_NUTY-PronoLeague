import { InternalServerErrorException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { ClockService } from '../clock/clock.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { INVITE_CODE_MAX_ATTEMPTS, LeaguesService } from './leagues.service.js';

function uniqueViolation(): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  });
}

const CREATED = {
  id: 1,
  name: 'Ligue',
  inviteCode: 'AAAAAA',
  ownerId: 7,
  createdAt: new Date('2026-01-01T12:00:00Z'),
};

function serviceWith(create: ReturnType<typeof vi.fn>): LeaguesService {
  const prisma = { league: { create } } as unknown as PrismaService;
  const clock = { now: () => CREATED.createdAt } as ClockService;
  return new LeaguesService(prisma, clock);
}

describe('LeaguesService.create : collision du code d’invitation', () => {
  it('réessaie avec un nouveau code après une violation d’unicité', async () => {
    const create = vi
      .fn()
      .mockRejectedValueOnce(uniqueViolation())
      .mockResolvedValueOnce(CREATED);

    const league = await serviceWith(create).create(7, 'Ligue');

    expect(league).toEqual(CREATED);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('abandonne avec une erreur claire après le nombre maximal de tentatives', async () => {
    const create = vi.fn().mockRejectedValue(uniqueViolation());

    await expect(serviceWith(create).create(7, 'Ligue')).rejects.toThrow(
      InternalServerErrorException,
    );
    expect(create).toHaveBeenCalledTimes(INVITE_CODE_MAX_ATTEMPTS);
  });

  it('ne masque pas une autre erreur de la base', async () => {
    const create = vi.fn().mockRejectedValue(new Error('disque plein'));

    await expect(serviceWith(create).create(7, 'Ligue')).rejects.toThrow(
      'disque plein',
    );
    expect(create).toHaveBeenCalledTimes(1);
  });
});
