import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import type { AuthUser } from './auth-user.js';

/**
 * Vérifie le jeton `Authorization: Bearer …` (signature, expiration) puis relit
 * l'utilisateur en base à chaque requête : un compte supprimé ou un rôle modifié
 * prend effet immédiatement (le rôle n'est jamais lu dans le jeton).
 */
@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<AuthUser> {
  constructor(
    private readonly auth: AuthService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  protected validate(claims: JwtClaims): Promise<AuthUser | null> | null {
    const userId = Number(claims.sub);
    if (!Number.isInteger(userId)) {
      return null;
    }
    return this.auth.findUserById(userId);
  }
}
