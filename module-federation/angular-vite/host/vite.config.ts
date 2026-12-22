import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';
import { withZephyr, type ModuleFederationOptions } from 'vite-plugin-zephyr';

const mfConfig: ModuleFederationOptions = {
  name: 'angular_vite_host',
  dts: false,
  shareStrategy: 'loaded-first',
  filename: 'remoteEntry.js',
  remotes: {
    angular_vite_remote: {
      type: 'module',
      name: 'angular_vite_remote',
      entry: 'http://localhost:6553/remoteEntry.js',
      entryGlobalName: 'angular_vite_remote',
      shareScope: 'default',
    },
  },
  shared: {
    '@angular/core': { singleton: true, strictVersion: true },
    '@angular/common': { singleton: true, strictVersion: true },
    '@angular/platform-browser': { singleton: true, strictVersion: true },
    rxjs: { singleton: true },
  },
};

export default defineConfig({
  plugins: [angular(), withZephyr({ mfConfig })],
  server: {
    strictPort: true,
    origin: 'http://localhost:6552',
    port: 6552,
  },
  build: {
    target: 'chrome89',
  },
});
