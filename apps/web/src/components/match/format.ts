import type { Score } from '../../api/matches';

/**
 * Affichage des scores et des instants : heure locale du navigateur pour le coup d'envoi,
 * durée restante pour le compte à rebours. Aucune règle métier ici.
 */
const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MS_PER_MINUTE = MS_PER_SECOND * SECONDS_PER_MINUTE;
const MS_PER_HOUR = MS_PER_MINUTE * MINUTES_PER_HOUR;
const MS_PER_DAY = MS_PER_HOUR * HOURS_PER_DAY;
const TWO_DIGITS = 2;

/** Pas de `timeZone` : `Intl` utilise le fuseau du navigateur (heure locale). */
const KICKOFF_FORMAT = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatKickoff(isoInstant: string): string {
  return KICKOFF_FORMAT.format(new Date(isoInstant));
}

function pad(value: number): string {
  return String(value).padStart(TWO_DIGITS, '0');
}

/** Durée restante lisible : « 2 j 03:04:05 » ou « 03:04:05 » sous un jour. */
export function formatCountdown(remainingMs: number): string {
  const days = Math.floor(remainingMs / MS_PER_DAY);
  const hours = Math.floor((remainingMs % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((remainingMs % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((remainingMs % MS_PER_MINUTE) / MS_PER_SECOND);
  const clock = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days} j ${clock}` : clock;
}

export function formatScore(score: Score): string {
  return `${score.homeScore} – ${score.awayScore}`;
}
