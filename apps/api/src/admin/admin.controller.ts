import { Controller, Get } from '@nestjs/common';
import { AdminOnly } from './admin-only.decorator.js';

/** Routes réservées aux administrateurs. Les routes `/api/admin/...` des autres lots posent aussi @AdminOnly(). */
@AdminOnly()
@Controller('admin')
export class AdminController {
  /** Vérifie qu'on est connecté en administrateur (utile au front pour afficher l'espace admin). */
  @Get('ping')
  ping(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
