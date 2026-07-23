import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load .env (including non-VITE_ vars) so the dev proxy can read the secret
  // key without ever exposing it to the client bundle.
  const env = loadEnv(mode, process.cwd(), '');
  const TMDB_API_KEY = env.TMDB_API_KEY || '';

  return {
    plugins: [react()],
    server: {
      port: 3000,
      open: true,
      // Mirrors the production Vercel function: forwards /api/tmdb/* to TMDB
      // and injects the key server-side during local development.
      proxy: {
        '/api/tmdb': {
          target: 'https://api.themoviedb.org/3',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/tmdb/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const url = new URL(proxyReq.path, 'https://api.themoviedb.org');
              if (TMDB_API_KEY) url.searchParams.set('api_key', TMDB_API_KEY);
              proxyReq.path = url.pathname + url.search;
            });
          },
        },
      },
    },
  };
});
