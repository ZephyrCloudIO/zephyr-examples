import { defineConfig } from "@playwright/test";
import { host, remotes, origin, localEntry } from "./federation";

const deployed = process.env.STORE_URL;
export default defineConfig({
  testDir: "./tests",
  timeout: 75_000,
  expect: { timeout: 20_000 },
  use: { baseURL: deployed || origin(host.port), browserName: "chromium" },
  webServer: deployed
    ? undefined
    : [
        ...Object.values(remotes).map(({ name, port }) => ({
          command: "pnpm exec vp run " + name + "#dev",
          url: localEntry(port),
          reuseExistingServer: !process.env.CI,
        })),
        {
          command: "pnpm exec vp run " + host.name + "#dev",
          url: origin(host.port),
          reuseExistingServer: !process.env.CI,
        },
      ],
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
