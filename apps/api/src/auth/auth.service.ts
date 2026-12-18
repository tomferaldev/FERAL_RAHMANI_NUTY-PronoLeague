import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from './auth-user.js';

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

/** Colonnes renvoyées au client : le hash du mot de passe n'en fait jamais partie. */
const PUBLIC_USER_FIELDS = { id: true, username: true, isAdmin: true } as const;

const UNIQUE_CONSTRAINT_VIOLATION = 'P2002';
const INVALID_CREDENTIALS_MESSAGE = 'Pseudo ou mot de passe incorrect';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(username: string, password: string): Promise<AuthResponse> {
    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.createUser(username, passwordHash);
    return this.signIn(user);
  }

  async login(username: string, password: string): Promise<AuthResponse> {
    const found = await this.prisma.user.findUnique({ where: { username } });
    // PasswordHasher.verify fait le même travail même sans hash (pseudo inconnu) : même temps de réponse.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!valid || !found) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }
    return this.signIn({
      id: found.id,
      username: found.username,
      isAdmin: found.isAdmin,
    });
  }

  findUserById(id: number): Promise<AuthUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: PUBLIC_USER_FIELDS,
    });
  }

  /** L'unicité du pseudo est garantie par la base : on traduit sa violation en 409. */
  private async createUser(
    username: string,
    passwordHash: string,
  ): Promise<AuthUser> {
    try {
      return await this.prisma.user.create({
        data: { username, passwordHash },
        select: PUBLIC_USER_FIELDS,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_CONSTRAINT_VIOLATION
      ) {
        throw new ConflictException('Ce pseudo est déjà pris');
      }
      throw error;
    }
  }

  private async signIn(user: AuthUser): Promise<AuthResponse> {
    const { accessToken } = await this.tokens.issue(String(user.id), {
      method: 'password',
    });
    return { token: accessToken, user };
  }
}
