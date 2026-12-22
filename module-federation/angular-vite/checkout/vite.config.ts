import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';
import { withZephyr, type ModuleFederationOptions } from 'vite-plugin-zephyr';

const mfConfig: ModuleFederationOptions = {
  name: 'angular_vite_checkout',
  dts: false,
  shareStrategy: 'loaded-first',
  filename: 'remoteEntry.js',
  exposes: {
    './Checkout': './src/Checkout.ts',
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
    origin: 'http://localhost:7373',
    port: 7373,
  },
  build: {
    target: 'chrome89',
  },
});
