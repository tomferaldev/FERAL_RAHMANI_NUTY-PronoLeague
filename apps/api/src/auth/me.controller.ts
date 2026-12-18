import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from './auth-user.js';

@Controller('me')
export class MeController {
  /** L'utilisateur du jeton, déjà relu en base par JwtAuthProvider. */
  @Get()
  me(@CurrentUser() user: AuthUser): AuthUser {
    return user;
  }
}
