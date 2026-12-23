import { defineConfig } from 'vite';

// Fastify needs only this bundle. The browser assets are already on Zephyr.
export default defineConfig({
  publicDir: false,
  // Without this definition Vite also bundles the development builds of React.
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    ssr: 'server/fastify.tsx',
    outDir: 'dist-server',
    target: 'node24',
    rolldownOptions: { output: { entryFileNames: 'server.mjs' } },
  },
  ssr: { noExternal: true },
});
