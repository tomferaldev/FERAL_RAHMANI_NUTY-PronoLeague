import { motion } from 'motion/react';
import type { MatchView, Score } from '../../api/matches';
import { formatCountdown, formatScore } from './format';

const LOCK_POP_SCALE = 0.4;
const POINTS_POP_SCALE = 0.6;
const PLURAL_RULES = new Intl.PluralRules('fr-FR');

function pointsLabel(points: number): string {
  const unit = PLURAL_RULES.select(points) === 'one' ? 'pt' : 'pts';
  return `+${points} ${unit}`;
}

export function Countdown({ remainingMs }: { remainingMs: number }) {
  return (
    <p className="match-card__countdown">
      <span aria-hidden="true">⏱ </span>
      Coup d'envoi dans{' '}
      <span className="match-card__clock">{formatCountdown(remainingMs)}</span>
    </p>
  );
}

/** Cadenas affiché dès le coup d'envoi (sans recharger la page). */
export function LockBadge() {
  return (
    <motion.p
      className="match-card__lock"
      initial={{ scale: LOCK_POP_SCALE, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <span aria-hidden="true">🔒 </span>
      Pronostics fermés
    </motion.p>
  );
}

function MyPredictionLine({ prediction }: { prediction: Score | null }) {
  return (
    <p className="match-card__my-prediction">
      {prediction
        ? `Ton prono : ${formatScore(prediction)}`
        : "Tu n'as pas pronostiqué ce match."}
    </p>
  );
}

/** Match verrouillé (coup d'envoi passé, résultat pas encore saisi). */
export function LockedMatch({ match }: { match: MatchView }) {
  return (
    <div className="match-card__body">
      <LockBadge />
      <MyPredictionLine prediction={match.myPrediction} />
    </div>
  );
}

/** Match terminé : résultat officiel et points calculés par l'API. */
export function FinishedMatch({ match }: { match: MatchView }) {
  return (
    <div className="match-card__body">
      {match.result && (
        <p className="match-card__result">
          Résultat final{' '}
          <strong className="match-card__final-score">
            {formatScore(match.result)}
          </strong>
        </p>
      )}
      <MyPredictionLine prediction={match.myPrediction} />
      {match.myPoints !== null && (
        <motion.p
          className="match-card__points"
          initial={{ scale: POINTS_POP_SCALE, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          {pointsLabel(match.myPoints)}
        </motion.p>
      )}
    </div>
  );
}
