import { Body, Controller, Post } from '@nestjs/common';
import { AdminOnly } from '../admin/admin-only.decorator.js';
import { CreateMatchDto } from './dto/create-match.dto.js';
import { MatchesService, type MatchRecord } from './matches.service.js';

@AdminOnly()
@Controller('admin/matches')
export class AdminMatchesController {
  constructor(private readonly matches: MatchesService) {}

  @Post()
  create(@Body() body: CreateMatchDto): Promise<MatchRecord> {
    return this.matches.create(body);
  }
}
