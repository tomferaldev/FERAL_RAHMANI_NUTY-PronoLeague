import { randomInt } from 'node:crypto';

/** Majuscules et chiffres sans ambiguïté visuelle : ni 0/O, ni 1/I/L. */
export const INVITE_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const INVITE_CODE_LENGTH = 6;

/** Tirage d'un entier dans [0, max[ : injectable pour rendre le code déterministe en test. */
export type RandomIndex = (max: number) => number;

export function generateInviteCode(
  randomIndex: RandomIndex = (max) => randomInt(max),
): string {
  let code = '';
  for (let position = 0; position < INVITE_CODE_LENGTH; position++) {
    code += INVITE_CODE_ALPHABET[randomIndex(INVITE_CODE_ALPHABET.length)];
  }
  return code;
}

/** Un code saisi à la main est insensible à la casse et aux espaces autour. */
export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase();
}
