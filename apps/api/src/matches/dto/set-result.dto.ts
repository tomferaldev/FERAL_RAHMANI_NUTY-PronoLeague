import { IsInt, Max, Min } from 'class-validator';

export const MAX_GOALS = 99;

/** Résultat final saisi par un administrateur : entiers entre 0 et MAX_GOALS. Une chaîne ("2") est refusée (pas de conversion implicite). */
export class SetResultDto {
  @IsInt({ message: 'Le score à domicile doit être un nombre entier' })
  @Min(0, { message: 'Le score à domicile ne peut pas être négatif' })
  @Max(MAX_GOALS, {
    message: `Le score à domicile doit être au plus ${MAX_GOALS}`,
  })
  homeScore: number;

  @IsInt({ message: "Le score à l'extérieur doit être un nombre entier" })
  @Min(0, { message: "Le score à l'extérieur ne peut pas être négatif" })
  @Max(MAX_GOALS, {
    message: `Le score à l'extérieur doit être au plus ${MAX_GOALS}`,
  })
  awayScore: number;
}
