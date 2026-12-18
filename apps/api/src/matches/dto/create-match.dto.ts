import { Transform } from 'class-transformer';
import {
  IsISO8601,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export const TEAM_NAME_MAX_LENGTH = 40;

/** Date ISO 8601 AVEC fuseau explicite (`Z` ou `±hh:mm`) : sans fuseau, l'instant serait ambigu (R4). */
const ISO_WITH_TIMEZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateMatchDto {
  @Transform(trimString)
  @IsString({ message: "L'équipe à domicile est obligatoire" })
  @MinLength(1, { message: "L'équipe à domicile est obligatoire" })
  @MaxLength(TEAM_NAME_MAX_LENGTH, {
    message: `L'équipe à domicile doit faire au plus ${TEAM_NAME_MAX_LENGTH} caractères`,
  })
  homeTeam: string;

  @Transform(trimString)
  @IsString({ message: "L'équipe à l'extérieur est obligatoire" })
  @MinLength(1, { message: "L'équipe à l'extérieur est obligatoire" })
  @MaxLength(TEAM_NAME_MAX_LENGTH, {
    message: `L'équipe à l'extérieur doit faire au plus ${TEAM_NAME_MAX_LENGTH} caractères`,
  })
  awayTeam: string;

  @IsString({ message: "La date du coup d'envoi est obligatoire" })
  @Matches(ISO_WITH_TIMEZONE, {
    message:
      "La date du coup d'envoi doit être au format ISO 8601 avec fuseau (ex. 2026-06-01T18:00:00Z ou 2026-06-01T20:00:00+02:00)",
  })
  @IsISO8601(
    { strict: true },
    { message: "La date du coup d'envoi n'est pas une date valide" },
  )
  kickoffAt: string;
}
