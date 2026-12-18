import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import { MatchesService, type MatchView } from './matches.service.js';

@Controller('matches')
export class MatchesController {
  constructor(private readonly matches: MatchesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<MatchView[]> {
    return this.matches.listForUser(user.id);
  }

  @Get(':id')
  detail(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MatchView> {
    return this.matches.getForUser(id, user.id);
  }
}
