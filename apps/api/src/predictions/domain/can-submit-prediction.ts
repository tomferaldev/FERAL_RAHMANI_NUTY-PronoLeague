// R4 : un pronostic n'est accepté que STRICTEMENT avant le coup d'envoi. Fonction pure : « maintenant » est un paramètre.
import { isBeforeKickoff } from '../../matches/domain/match-status.js';

/** Vrai si un pronostic peut être créé ou modifié à l'instant `now` (comparaison d'instants UTC en millisecondes). */
export function canSubmitPrediction(now: Date, kickoffAt: Date): boolean {
  return isBeforeKickoff(now, kickoffAt);
}
