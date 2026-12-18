import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export const LEAGUE_NAME_MAX_LENGTH = 40;

export class CreateLeagueDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Le nom de la ligue est obligatoire' })
  @MinLength(1, { message: 'Le nom de la ligue est obligatoire' })
  @MaxLength(LEAGUE_NAME_MAX_LENGTH, {
    message: `Le nom de la ligue doit faire au plus ${LEAGUE_NAME_MAX_LENGTH} caractères`,
  })
  name: string;
}
