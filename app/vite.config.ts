import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * `VITE_BASE` lets the same build target a GitHub Pages project site
 * (`VITE_BASE=/arushi-app/`) without changing anything else. Defaults to `/`.
 */
const BUILD_STAMP = new Date().toISOString().slice(0, 16).replace('T', ' ');

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(`${process.env.VITE_BUILD_NUMBER ?? 'dev'} | ${BUILD_STAMP}`),
  },
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
});
