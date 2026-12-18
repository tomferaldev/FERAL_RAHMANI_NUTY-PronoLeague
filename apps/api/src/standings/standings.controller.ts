import { Controller, Get, Param } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import type { StandingsEntry } from './domain/build-standings.js';
import { StandingsService } from './standings.service.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';

@Controller('leagues')
export class StandingsController {
  constructor(private readonly standings: StandingsService) {}

  @Get(':id/standings')
  getStandings(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<StandingsEntry[]> {
    return this.standings.getStandings(id, user.id);
  }
}
