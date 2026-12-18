import { Module } from '@nestjs/common';
import { AdminMatchesController } from './admin-matches.controller.js';
import { MatchesController } from './matches.controller.js';
import { MatchesService } from './matches.service.js';

/** Matchs : création (admin) et liste. Exporte MatchesService (findByIdOrThrow) pour pronostics et résultats. */
@Module({
  controllers: [MatchesController, AdminMatchesController],
  providers: [MatchesService],
  exports: [MatchesService],
})
export class MatchesModule {}
