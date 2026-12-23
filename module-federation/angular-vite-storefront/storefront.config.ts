import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';
import { withZephyr, type ModuleFederationOptions } from 'vite-plugin-zephyr';

export function storefront(port: number, app: ModuleFederationOptions) {
  const mfConfig: ModuleFederationOptions = {
    ...app,
    filename: 'remoteEntry.js',
    dts: false,
    shareStrategy: 'loaded-first',
    shared: {
      '@angular/core': { singleton: true, strictVersion: true },
      '@angular/common': { singleton: true, strictVersion: true },
      '@angular/platform-browser': { singleton: true, strictVersion: true },
      rxjs: { singleton: true },
    },
  };
  return defineConfig({
    // Shared templates live outside the app root. Analog HMR requests them from a missing @ng endpoint.
    plugins: [angular({ liveReload: false }), withZephyr({ mfConfig })],
    server: { port, strictPort: true, origin: 'http://localhost:' + port },
  });
}
