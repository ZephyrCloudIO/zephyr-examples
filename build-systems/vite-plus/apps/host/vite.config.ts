import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import { withZephyr } from "vite-plugin-zephyr";
import { host, localEntry, remotes, shared } from "../../federation";

const entries = Object.entries(remotes).map(([region, { name, port }]) => [
  name,
  {
    name,
    type: "module",
    // Zephyr supplies the production URL. Never fall back to a local server.
    entry:
      process.env.NODE_ENV === "production" ? "/" + region + "/remoteEntry.js" : localEntry(port),
  },
]);

export default defineConfig({
  run: {
    tasks: {
      build: {
        command: "vp build",
        dependsOn: Object.values(remotes).map(({ name }) => name + "#build"),
        cache: false,
      },
    },
  },
  plugins: [
    react(),
    withZephyr({
      mfConfig: {
        name: host.name,
        filename: "remoteEntry.js",
        dts: false,
        shareStrategy: "loaded-first",
        remotes: Object.fromEntries(entries),
        shared,
      },
    }),
  ],
  server: { host: "127.0.0.1", port: host.port, strictPort: true },
});
