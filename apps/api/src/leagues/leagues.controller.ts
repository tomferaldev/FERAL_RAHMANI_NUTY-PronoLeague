import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import { CreateLeagueDto } from './dto/create-league.dto.js';
import { JoinLeagueDto } from './dto/join-league.dto.js';
import {
  LeaguesService,
  type League,
  type LeagueDetail,
  type LeagueWithMemberCount,
} from './leagues.service.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';

@Controller('leagues')
export class LeaguesController {
  constructor(private readonly leagues: LeaguesService) {}

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() body: CreateLeagueDto,
  ): Promise<League> {
    return this.leagues.create(user.id, body.name);
  }

  @Post('join')
  @HttpCode(HttpStatus.OK) // rejoindre est idempotent : 200, pas 201
  join(
    @CurrentUser() user: AuthUser,
    @Body() body: JoinLeagueDto,
  ): Promise<League> {
    return this.leagues.join(user.id, body.inviteCode);
  }

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<LeagueWithMemberCount[]> {
    return this.leagues.listForUser(user.id);
  }

  @Get(':id')
  detail(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<LeagueDetail> {
    return this.leagues.getDetail(id, user.id);
  }
}
