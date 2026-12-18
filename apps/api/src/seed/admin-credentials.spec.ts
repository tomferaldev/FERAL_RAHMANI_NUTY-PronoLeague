import { readAdminCredentials } from './admin-credentials.js';

describe('readAdminCredentials', () => {
  it("lit le pseudo et le mot de passe depuis l'environnement", () => {
    expect(
      readAdminCredentials({
        ADMIN_USERNAME: 'chef',
        ADMIN_PASSWORD: 'un-vrai-mot-de-passe',
      }),
    ).toEqual({ username: 'chef', password: 'un-vrai-mot-de-passe' });
  });

  it('refuse un ADMIN_USERNAME absent', () => {
    expect(() =>
      readAdminCredentials({ ADMIN_PASSWORD: 'un-vrai-mot-de-passe' }),
    ).toThrow(/ADMIN_USERNAME/);
  });

  it('refuse un ADMIN_PASSWORD absent', () => {
    expect(() => readAdminCredentials({ ADMIN_USERNAME: 'chef' })).toThrow(
      /ADMIN_PASSWORD/,
    );
  });

  it('refuse le mot de passe factice « change-me » de .env.example', () => {
    expect(() =>
      readAdminCredentials({
        ADMIN_USERNAME: 'chef',
        ADMIN_PASSWORD: 'change-me',
      }),
    ).toThrow(/change-me/);
  });

  it('refuse un mot de passe de 7 caractères (limite) et accepte 8', () => {
    expect(() =>
      readAdminCredentials({
        ADMIN_USERNAME: 'chef',
        ADMIN_PASSWORD: '1234567',
      }),
    ).toThrow(/8 caractères/);
    expect(
      readAdminCredentials({
        ADMIN_USERNAME: 'chef',
        ADMIN_PASSWORD: '12345678',
      }).password,
    ).toBe('12345678');
  });

  it.each([
    ['trop court (2 caractères)', 'ab'],
    ['trop long (21 caractères)', 'a'.repeat(21)],
    ['caractère interdit (espace)', 'jean pierre'],
  ])('refuse un ADMIN_USERNAME %s', (_label, username) => {
    expect(() =>
      readAdminCredentials({
        ADMIN_USERNAME: username,
        ADMIN_PASSWORD: 'un-vrai-mot-de-passe',
      }),
    ).toThrow(/ADMIN_USERNAME/);
  });

  it('accepte un ADMIN_USERNAME de 20 caractères (limite)', () => {
    expect(
      readAdminCredentials({
        ADMIN_USERNAME: 'a'.repeat(20),
        ADMIN_PASSWORD: 'un-vrai-mot-de-passe',
      }).username,
    ).toHaveLength(20);
  });

  it('refuse un mot de passe de 129 caractères (limite) et accepte 128', () => {
    expect(() =>
      readAdminCredentials({
        ADMIN_USERNAME: 'chef',
        ADMIN_PASSWORD: 'a'.repeat(129),
      }),
    ).toThrow(/128 caractères/);
    expect(
      readAdminCredentials({
        ADMIN_USERNAME: 'chef',
        ADMIN_PASSWORD: 'a'.repeat(128),
      }).password,
    ).toHaveLength(128);
  });
});
