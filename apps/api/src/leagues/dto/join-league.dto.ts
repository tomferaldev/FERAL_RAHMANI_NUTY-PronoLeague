import { Transform } from 'class-transformer';
import { IsString, MinLength } from 'class-validator';
import { normalizeInviteCode } from '../domain/invite-code.js';

export class JoinLeagueDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeInviteCode(value) : value,
  )
  @IsString({ message: "Le code d'invitation est obligatoire" })
  @MinLength(1, { message: "Le code d'invitation est obligatoire" })
  inviteCode: string;
}
