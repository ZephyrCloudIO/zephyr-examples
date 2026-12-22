import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import { withZephyr } from "vite-plugin-zephyr";

export default defineConfig({
  plugins: [
    react(),
    withZephyr({
      mfConfig: {
        name: "vite_plus_catalog",
        filename: "remoteEntry.js",
        dts: false,
        exposes: { "./Catalog": "./src/Catalog.tsx" },
        shared: { react: { singleton: true }, "react-dom": { singleton: true } },
      },
    }),
  ],
  server: {
    host: "127.0.0.1",
    port: 6772,
    strictPort: true,
    origin: "http://127.0.0.1:6772",
    cors: { origin: "http://127.0.0.1:6771" },
  },
  experimental: { renderBuiltUrl: () => ({ relative: true }) },
});
