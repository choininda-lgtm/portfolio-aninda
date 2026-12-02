import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev: semua request /api diteruskan ke backend lokal, jadi tidak ada masalah CORS/cookie.
// Production: set VITE_API_URL ke URL backend (Render).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: false },
    },
  },
});
