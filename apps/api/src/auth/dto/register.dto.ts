import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,20}$/;
export const MIN_PASSWORD_LENGTH = 8;
/** Au-delà, scrypt refuserait le mot de passe (4 Kio) : on répond 400 plutôt que 500. */
export const MAX_PASSWORD_LENGTH = 128;

export class RegisterDto {
  @IsString({ message: 'Le pseudo est obligatoire' })
  @Matches(USERNAME_PATTERN, {
    message:
      'Le pseudo doit faire 3 à 20 caractères parmi lettres, chiffres, _ et -',
  })
  username: string;

  @IsString({ message: 'Le mot de passe est obligatoire' })
  @MinLength(MIN_PASSWORD_LENGTH, {
    message: `Le mot de passe doit faire au moins ${MIN_PASSWORD_LENGTH} caractères`,
  })
  @MaxLength(MAX_PASSWORD_LENGTH, {
    message: `Le mot de passe doit faire au plus ${MAX_PASSWORD_LENGTH} caractères`,
  })
  password: string;
}
