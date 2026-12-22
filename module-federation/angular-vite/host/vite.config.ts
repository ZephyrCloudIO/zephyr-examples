import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';
import { withZephyr, type ModuleFederationOptions } from 'vite-plugin-zephyr';

import { remotes } from './src/remotes';

const mfConfig: ModuleFederationOptions = {
  name: 'angular_vite_host',
  dts: false,
  shareStrategy: 'loaded-first',
  filename: 'remoteEntry.js',
  remotes,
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
    origin: 'http://localhost:7370',
    port: 7370,
  },
  build: {
    target: 'chrome89',
  },
});
