import { Module } from '@nestjs/common';
import { LeaguesModule } from '../leagues/leagues.module.js';
import { StandingsController } from './standings.controller.js';
import { StandingsService } from './standings.service.js';

/** Classement d'une ligue (R6, R8). */
@Module({
  imports: [LeaguesModule],
  controllers: [StandingsController],
  providers: [StandingsService],
})
export class StandingsModule {}
