import { defineConfig } from 'vitest/config';

// Tests unitaires : fichiers *.spec.ts à côté du code (règles métier pures, services).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
  },
});
