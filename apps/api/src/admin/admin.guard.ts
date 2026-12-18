import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';

export const ADMIN_ONLY_MESSAGE =
  'Cette action est réservée aux administrateurs';

/**
 * Refuse (403) tout utilisateur qui n'est pas administrateur.
 * S'exécute APRÈS le guard d'authentification global (401 sans jeton valide) :
 * `request.user` est alors l'utilisateur relu en base par JwtAuthProvider,
 * donc `isAdmin` vient de la base et jamais du jeton ni de la requête.
 * Sans utilisateur (cas qui ne devrait pas arriver), on refuse par défaut.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: AuthUser | null }>();
    if (user?.isAdmin !== true) {
      throw new ForbiddenException(ADMIN_ONLY_MESSAGE);
    }
    return true;
  }
}
