import { IsNotEmpty, IsString } from 'class-validator';

/** Connexion : pas de règle de format ici, seulement des champs présents (même réponse 401 sinon). */
export class LoginDto {
  @IsString({ message: 'Le pseudo est obligatoire' })
  @IsNotEmpty({ message: 'Le pseudo est obligatoire' })
  username: string;

  @IsString({ message: 'Le mot de passe est obligatoire' })
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  password: string;
}
