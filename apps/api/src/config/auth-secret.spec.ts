import { MIN_AUTH_SECRET_BYTES, readAuthSecret } from './auth-secret.js';

describe('readAuthSecret', () => {
  it('renvoie le secret tel quel quand il fait au moins 32 octets', () => {
    const secret = 'a'.repeat(MIN_AUTH_SECRET_BYTES);
    expect(readAuthSecret({ AUTH_SECRET: secret })).toBe(secret);
  });

  it('refuse un secret absent avec un message clair', () => {
    expect(() => readAuthSecret({})).toThrow(/AUTH_SECRET est absent/);
  });

  it('refuse un secret vide', () => {
    expect(() => readAuthSecret({ AUTH_SECRET: '' })).toThrow(
      /AUTH_SECRET est absent/,
    );
  });

  it('refuse un secret de 31 octets (limite)', () => {
    expect(() => readAuthSecret({ AUTH_SECRET: 'a'.repeat(31) })).toThrow(
      /au moins 32 octets/,
    );
  });

  it('compte les octets et non les caractères (é = 2 octets : 16 « é » = 32 octets)', () => {
    const secret = 'é'.repeat(16);
    expect(readAuthSecret({ AUTH_SECRET: secret })).toBe(secret);
  });
});
