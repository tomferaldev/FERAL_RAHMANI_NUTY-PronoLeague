import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

/**
 * Plus grand identifiant admis : un entier signé 32 bits (type `Int` de Prisma).
 * Au-delà, la base ne peut pas le lire (ce qui donnait une 500) et aucune ligne ne porte cet identifiant.
 */
export const MAX_ID = 2_147_483_647;

export const INVALID_ID_MESSAGE =
  'Identifiant invalide : un entier positif est attendu';

const DIGITS_ONLY = /^\d+$/;

/**
 * Valide un identifiant dans l'URL (`@Param('id', ParseIdPipe)`) : chiffres seulement,
 * entier de 1 à MAX_ID. Sinon 400. À utiliser à la place de ParseIntPipe, partout.
 */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = DIGITS_ONLY.test(value) ? Number(value) : Number.NaN;
    if (!Number.isSafeInteger(id) || id < 1 || id > MAX_ID) {
      throw new BadRequestException(INVALID_ID_MESSAGE);
    }
    return id;
  }
}
