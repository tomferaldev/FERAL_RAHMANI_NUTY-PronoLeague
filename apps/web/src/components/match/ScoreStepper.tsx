import { AnimatePresence, motion } from 'motion/react';

/** Bornes de saisie alignées sur la validation de l'API (entiers de 0 à 99). */
const MIN_SCORE = 0;
const MAX_SCORE = 99;
const STEP = 1;
const TAP_SCALE = 0.85;
const DIGIT_OFFSET_PX = 12;

interface ScoreStepperProps {
  team: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

/** Sélecteur de score d'une équipe : boutons − / + et chiffre animé. */
export function ScoreStepper({
  team,
  value,
  onChange,
  disabled = false,
}: ScoreStepperProps) {
  return (
    <div className="stepper" role="group" aria-label={`Buts de ${team}`}>
      <span className="stepper__team">{team}</span>
      <div className="stepper__controls">
        <motion.button
          type="button"
          className="stepper__button"
          aria-label={`Retirer un but à ${team}`}
          disabled={disabled || value <= MIN_SCORE}
          whileTap={{ scale: TAP_SCALE }}
          onClick={() => onChange(value - STEP)}
        >
          −
        </motion.button>
        <output className="stepper__value" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              initial={{ y: -DIGIT_OFFSET_PX, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: DIGIT_OFFSET_PX, opacity: 0 }}
            >
              {value}
            </motion.span>
          </AnimatePresence>
        </output>
        <motion.button
          type="button"
          className="stepper__button"
          aria-label={`Ajouter un but à ${team}`}
          disabled={disabled || value >= MAX_SCORE}
          whileTap={{ scale: TAP_SCALE }}
          onClick={() => onChange(value + STEP)}
        >
          +
        </motion.button>
      </div>
    </div>
  );
}
