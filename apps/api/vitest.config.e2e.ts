import { defineConfig } from 'vitest/config';

// Tests d'intégration : appellent l'API HTTP réelle (supertest) sur une base SQLite jetable.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['test/support/global-setup.ts'],
    // Secret factice réservé aux tests (les tests ne passent pas par main.ts ni par .env).
    env: { AUTH_SECRET: 'secret-de-test-uniquement-pas-pour-la-prod-0123456789' },
  },
});
