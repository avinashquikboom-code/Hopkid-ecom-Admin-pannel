import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const backendProxyTarget =
  process.env.VITE_BACKEND_PROXY_TARGET || 'https://api.hopkid.hariharibol.com';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
  },
  server: {
    proxy: {
      '/api': { target: backendProxyTarget, changeOrigin: true },
      '/uploads': { target: backendProxyTarget, changeOrigin: true },
    },
  },
});
