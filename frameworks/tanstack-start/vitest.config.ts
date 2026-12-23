import { defineConfig } from 'vitest/config'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import { withZephyrTanstackStart } from 'vite-plugin-tanstack-start-zephyr'

export default defineConfig({
  plugins: [viteTsConfigPaths({ projects: ['./tsconfig.json'] }), withZephyrTanstackStart()],
  test: { environment: 'node' },
})
