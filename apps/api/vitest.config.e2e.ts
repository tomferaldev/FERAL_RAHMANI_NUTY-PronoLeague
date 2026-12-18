import { defineConfig } from 'vitest/config';

// Tests d'intégration : appellent l'API HTTP réelle (supertest) sur une base SQLite jetable.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['test/support/global-setup.ts'],
  },
});
