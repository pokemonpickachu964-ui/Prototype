import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    // Allow the Arena live-preview origin (and any local dev origin).
    allowedHosts: true,
    // Forward auth API calls to the Node server (`npm run server`) in dev.
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
