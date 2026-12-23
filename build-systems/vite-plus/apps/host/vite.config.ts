import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import { withZephyr } from "vite-plugin-zephyr";
import { host, entries, remotes, shared } from "../../federation";

export default defineConfig({
  run: {
    tasks: {
      deploy: {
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
        remotes: Object.fromEntries(
          entries(process.env.NODE_ENV === "development").map((remote) => [remote.name, remote]),
        ),
        shared,
      },
    }),
  ],
  server: { host: "127.0.0.1", port: host.port, strictPort: true },
});
