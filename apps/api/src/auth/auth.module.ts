import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { readAuthSecret } from '../config/auth-secret.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthProvider } from './jwt-auth.provider.js';
import { MeController } from './me.controller.js';

/** Durée de vie d'un jeton : pas de jeton de rafraîchissement, on se reconnecte après. */
export const ACCESS_TOKEN_TTL = '24h';

/**
 * Authentification par jeton bearer (JWT HS256 signé avec AUTH_SECRET).
 * AuthenticationModule installe un guard GLOBAL : toute route répond 401 sans
 * jeton valide, sauf celles marquées @Public().
 * À importer dans AppModule AVANT un futur AuthorizationModule (ordre des guards).
 */
@Module({
  imports: [
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        accessToken: { key: readAuthSecret(), ttl: ACCESS_TOKEN_TTL },
        refreshToken: false,
      }),
    }),
  ],
  controllers: [AuthController, MeController],
  providers: [AuthService, JwtAuthProvider],
})
export class AuthModule {}
