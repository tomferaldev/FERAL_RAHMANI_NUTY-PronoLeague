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
});
