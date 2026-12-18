import { Injectable } from '@nestjs/common';

/**
 * Horloge injectable : TOUT le code qui a besoin de « maintenant » (R4, R7)
 * passe par ce service, jamais par `new Date()` directement.
 * Les tests la remplacent par une horloge fixe (voir test/support/fixed-clock.ts).
 */
@Injectable()
export class ClockService {
  now(): Date {
    return new Date();
  }
}
