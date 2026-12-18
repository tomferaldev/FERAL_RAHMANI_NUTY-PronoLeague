import { Module } from '@nestjs/common';
import { LeaguesController } from './leagues.controller.js';
import { LeaguesService } from './leagues.service.js';

/** Ligues : création, code d'invitation, adhésion. Exporte LeaguesService (assertMember) pour classement et pronostics. */
@Module({
  controllers: [LeaguesController],
  providers: [LeaguesService],
  exports: [LeaguesService],
})
export class LeaguesModule {}
