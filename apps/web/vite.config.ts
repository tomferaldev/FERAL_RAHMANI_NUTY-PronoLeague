import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// En développement, le front (port 5173) redirige /api vers l'API NestJS (port 3000) :
// pas de CORS à gérer, et le front appelle toujours des URL relatives (/api/...).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': `http://localhost:${process.env.API_PORT ?? 3000}`,
    },
  },
});
