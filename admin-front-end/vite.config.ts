import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  // Workspace package changes frequently — don't pin a stale prebundle.
  optimizeDeps: {
    exclude: ['@repo/shared'],
  },
  build: {
    commonjsOptions: {
      include: [/@repo\/shared/, /node_modules/],
    },
  },
  server: {
    port: 5173,
    watch: {
      ignored: ['!**/node_modules/@repo/shared/**'],
    },
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL?.replace(/\/api\/v1$/, '') || 'http://localhost:3300',
        changeOrigin: true,
      },
    },
  },
});
