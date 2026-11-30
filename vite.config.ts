import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// Backend dev server origin (Spring Boot, context path /api)
const BACKEND_ORIGIN = process.env.VITE_API_ORIGIN || 'http://localhost:8080';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Proxy /api requests to the Spring Boot backend so the browser
      // sees a same-origin API and no CORS setup is needed.
      proxy: {
        '/api': {
          target: BACKEND_ORIGIN,
          changeOrigin: true,
        },
      },
    },
  };
});
