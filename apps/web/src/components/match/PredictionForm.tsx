import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { MatchView, Score } from '../../api/matches';
import { Button } from '../Button';
import { ScoreStepper } from './ScoreStepper';

/** Durée d'affichage de l'animation « but » après un enregistrement réussi. */
const GOAL_BANNER_MS = 1800;
const GOAL_POP_SCALE = 0.3;
const GOAL_OVERSHOOT_SCALE = 1.15;
const DEFAULT_SCORE = 0;

interface PredictionFormProps {
  match: MatchView;
  saving: boolean;
  /** Incrémenté à chaque enregistrement réussi : relance l'animation « but ». */
  goalCount: number;
  onSubmit: (score: Score) => void;
}

/** Saisie du pronostic : deux sélecteurs de score et un bouton d'envoi. */
export function PredictionForm({
  match,
  saving,
  goalCount,
  onSubmit,
}: PredictionFormProps) {
  const [homeScore, setHomeScore] = useState(
    match.myPrediction?.homeScore ?? DEFAULT_SCORE,
  );
  const [awayScore, setAwayScore] = useState(
    match.myPrediction?.awayScore ?? DEFAULT_SCORE,
  );
  const [celebratedGoal, setCelebratedGoal] = useState(0);
  const celebrating = goalCount > celebratedGoal;

  useEffect(() => {
    if (!celebrating) return undefined;
    const timer = setTimeout(
      () => setCelebratedGoal(goalCount),
      GOAL_BANNER_MS,
    );
    return () => clearTimeout(timer);
  }, [celebrating, goalCount]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ homeScore, awayScore });
  }

  return (
    <form className="prediction-form" onSubmit={handleSubmit}>
      <div className="prediction-form__scores">
        <ScoreStepper
          team={match.homeTeam}
          value={homeScore}
          onChange={setHomeScore}
          disabled={saving}
        />
        <span className="prediction-form__separator" aria-hidden="true">
          –
        </span>
        <ScoreStepper
          team={match.awayTeam}
          value={awayScore}
          onChange={setAwayScore}
          disabled={saving}
        />
      </div>
      <Button type="submit" busy={saving}>
        {match.myPrediction ? 'Modifier mon prono' : 'Valider mon prono'}
      </Button>
      <div role="status" className="prediction-form__status">
        <AnimatePresence>
          {celebrating && (
            <motion.p
              key={goalCount}
              className="prediction-form__goal"
              initial={{ scale: GOAL_POP_SCALE, opacity: 0 }}
              animate={{
                scale: [GOAL_POP_SCALE, GOAL_OVERSHOOT_SCALE, 1],
                opacity: 1,
              }}
              exit={{ opacity: 0 }}
            >
              <span aria-hidden="true">⚽ </span>
              BUT ! Prono enregistré
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
