import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { withZephyr } from 'vite-plugin-zephyr';
import { mfConfig } from './src/federation';

export default defineConfig({
  plugins: [react(), withZephyr({ mfConfig })],
  // Refresh the federation runtime and React proxies together on dev server restarts.
  optimizeDeps: { force: true },
  server: { port: 5173, strictPort: true },
  build: { target: 'chrome89' },
});
