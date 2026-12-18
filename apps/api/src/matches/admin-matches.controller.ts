import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { AdminOnly } from '../admin/admin-only.decorator.js';
import { CreateMatchDto } from './dto/create-match.dto.js';
import { SetResultDto } from './dto/set-result.dto.js';
import { MatchesService, type MatchRecord } from './matches.service.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';

@AdminOnly()
@Controller('admin/matches')
export class AdminMatchesController {
  constructor(private readonly matches: MatchesService) {}

  @Post()
  create(@Body() body: CreateMatchDto): Promise<MatchRecord> {
    return this.matches.create(body);
  }

  @Put(':matchId/result')
  setResult(
    @Param('matchId', ParseIdPipe) matchId: number,
    @Body() body: SetResultDto,
  ): Promise<MatchRecord> {
    return this.matches.setResult(matchId, body);
  }
}
