import { defineConfig } from "vite-plus";
import { localEntry } from "./src/catalog-entry";
import react from "@vitejs/plugin-react";
import { withZephyr } from "vite-plugin-zephyr";

export default defineConfig({
  run: {
    tasks: {
      build: {
        command: "vp build",
        dependsOn: ["vite_plus_catalog#build"],
        cache: false,
      },
    },
  },
  plugins: [
    react(),
    withZephyr({
      mfConfig: {
        name: "vite-plus-host",
        filename: "remoteEntry.js",
        dts: false,
        shareStrategy: "loaded-first",
        remotes: {
          vite_plus_catalog: {
            name: "vite_plus_catalog",
            type: "module",
            // Zephyr resolves the entry at runtime. Never fall back to a dev server in production.
            entry: process.env.NODE_ENV === "production" ? "/catalog/remoteEntry.js" : localEntry,
          },
        },
        shared: { react: { singleton: true }, "react-dom": { singleton: true } },
      },
    }),
  ],
  server: { host: "127.0.0.1", port: 6771, strictPort: true },
});
