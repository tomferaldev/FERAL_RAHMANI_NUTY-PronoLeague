import { UseGuards } from '@nestjs/common';
import { AdminGuard } from './admin.guard.js';

/**
 * Réserve une route (ou tout un controller) aux administrateurs : 403 sinon.
 *
 *   @AdminOnly()
 *   @Controller('admin/matches')
 *   export class AdminMatchesController { ... }
 *
 * Le guard n'a besoin d'aucun import de module : il ne dépend d'aucun provider.
 */
export const AdminOnly = (): ClassDecorator & MethodDecorator =>
  UseGuards(AdminGuard);
