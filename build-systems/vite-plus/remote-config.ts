import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import { withZephyr } from "vite-plugin-zephyr";
import { host, origin, remotes, shared } from "./federation";

export function remoteConfig(region: keyof typeof remotes) {
  const { name, port, modules } = remotes[region];
  const exposes = Object.fromEntries(modules.map((id) => ["./" + id, "./src/" + id + ".tsx"]));
  return defineConfig({
    base: "./",
    plugins: [
      react(),
      withZephyr({ mfConfig: { name, filename: "remoteEntry.js", dts: false, exposes, shared } }),
    ],
    server: {
      host: "127.0.0.1",
      port,
      strictPort: true,
      origin: origin(port),
      cors: { origin: origin(host.port) },
    },
  });
}
