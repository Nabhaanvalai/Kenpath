import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '');
  return {
    plugins: [react()],
    server: { port: 5173, strictPort: true, proxy: { '/api': `http://localhost:${env.PORT || 4000}` } },
  };
});
