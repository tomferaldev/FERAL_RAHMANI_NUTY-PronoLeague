import { ClockService } from '../../src/clock/clock.service.js';

/**
 * Horloge de test : l'heure ne bouge que quand le test le décide.
 * Usage : clock.set('2026-06-01T17:00:00Z') pour se placer une heure avant un coup d'envoi à 18h UTC.
 */
export class FixedClock extends ClockService {
  private current: Date;

  constructor(initial: string | Date = '2026-01-01T12:00:00Z') {
    super();
    this.current = new Date(initial);
  }

  override now(): Date {
    return new Date(this.current);
  }

  set(instant: string | Date): void {
    this.current = new Date(instant);
  }
}
