import { IsInt, Max, Min } from 'class-validator';

export const MIN_SCORE = 0;
export const MAX_SCORE = 99;

/**
 * Corps de PUT /api/matches/:matchId/prediction. Seuls ces deux champs sont gardés (whitelist) :
 * un `userId`, `id` ou `matchId` envoyé dans le corps est supprimé avant d'atteindre le service (R5).
 * Pas de conversion implicite : la chaîne "2" est refusée (400), pas convertie en 2.
 */
export class SubmitPredictionDto {
  @IsInt({ message: 'Le score à domicile doit être un nombre entier' })
  @Min(MIN_SCORE, {
    message: `Le score à domicile doit être au moins ${MIN_SCORE}`,
  })
  @Max(MAX_SCORE, {
    message: `Le score à domicile doit être au plus ${MAX_SCORE}`,
  })
  homeScore: number;

  @IsInt({ message: "Le score à l'extérieur doit être un nombre entier" })
  @Min(MIN_SCORE, {
    message: `Le score à l'extérieur doit être au moins ${MIN_SCORE}`,
  })
  @Max(MAX_SCORE, {
    message: `Le score à l'extérieur doit être au plus ${MAX_SCORE}`,
  })
  awayScore: number;
}
