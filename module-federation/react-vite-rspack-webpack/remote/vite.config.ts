import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { withZephyr } from 'vite-plugin-zephyr';

const mfConfig = {
  name: 'vite_remote',
  filename: 'remoteEntry.js',
  dts: false,
  exposes: {
    './Account': './src/Account.tsx',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
  },
};

export default defineConfig({
  plugins: [react(), withZephyr({ mfConfig })],
  // Refresh the federation runtime and React proxies together on dev server restarts.
  optimizeDeps: { force: true },
  server: { port: 5174, strictPort: true, origin: 'http://localhost:5174', cors: true },
  experimental: {
    renderBuiltUrl() {
      return { relative: true };
    },
  },
  build: {
    target: 'chrome89',
  },
});
