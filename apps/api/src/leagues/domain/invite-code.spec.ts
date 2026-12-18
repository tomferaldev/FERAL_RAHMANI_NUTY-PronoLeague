import {
  INVITE_CODE_ALPHABET,
  INVITE_CODE_LENGTH,
  generateInviteCode,
  normalizeInviteCode,
} from './invite-code.js';

describe('INVITE_CODE_ALPHABET', () => {
  it('ne contient aucun caractère ambigu (0 O 1 I L)', () => {
    for (const ambiguous of ['0', 'O', '1', 'I', 'L']) {
      expect(INVITE_CODE_ALPHABET).not.toContain(ambiguous);
    }
  });

  it('ne contient que des majuscules et des chiffres, sans doublon', () => {
    expect(INVITE_CODE_ALPHABET).toMatch(/^[A-Z0-9]+$/);
    expect(new Set(INVITE_CODE_ALPHABET).size).toBe(
      INVITE_CODE_ALPHABET.length,
    );
  });
});

describe('generateInviteCode', () => {
  it('produit 6 caractères tirés dans l’alphabet (aléa réel)', () => {
    for (let i = 0; i < 200; i++) {
      const code = generateInviteCode();
      expect(code).toHaveLength(INVITE_CODE_LENGTH);
      for (const char of code) {
        expect(INVITE_CODE_ALPHABET).toContain(char);
      }
    }
  });

  it('utilise le tirage injecté : indices 0, 1, 2, 3, 4, 5 → 6 premiers caractères', () => {
    let next = 0;
    const code = generateInviteCode(() => next++);
    expect(code).toBe(INVITE_CODE_ALPHABET.slice(0, INVITE_CODE_LENGTH));
  });

  it('demande un indice strictement inférieur à la taille de l’alphabet', () => {
    const maxima: number[] = [];
    generateInviteCode((max) => {
      maxima.push(max);
      return 0;
    });
    expect(maxima).toEqual(
      Array(INVITE_CODE_LENGTH).fill(INVITE_CODE_ALPHABET.length),
    );
  });
});

describe('normalizeInviteCode', () => {
  it('retire les espaces autour et passe en majuscules', () => {
    expect(normalizeInviteCode('  ab3k9x \n')).toBe('AB3K9X');
  });

  it('laisse un code déjà normalisé inchangé', () => {
    expect(normalizeInviteCode('AB3K9X')).toBe('AB3K9X');
  });
});
