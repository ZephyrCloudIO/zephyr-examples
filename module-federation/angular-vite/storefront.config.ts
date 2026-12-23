import angular from '@analogjs/vite-plugin-angular';
import linker from '@angular/compiler-cli/linker/babel';
import { transformAsync } from '@babel/core';
import { defineConfig } from 'vite';
import { withZephyr, type ModuleFederationOptions } from 'vite-plugin-zephyr';
import pkg from './package.json';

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
      'zephyr-examples-storefront/angular': {
        singleton: true,
        requiredVersion: pkg.dependencies['zephyr-examples-storefront'],
      },
      rxjs: { singleton: true },
    },
  };
  return defineConfig({
    plugins: [
      angular(),
      // Analog links fesm bundles. The storefront ships partial Angular declarations in dist/angular.
      {
        name: 'link-storefront',
        apply: 'build',
        transform: {
          filter: { id: /zephyr-examples-storefront\/dist\/angular\/.*\.js$/, code: /ɵɵngDeclare/ },
          async handler(code, filename) {
            const result = await transformAsync(code, { filename, plugins: [linker], sourceMaps: true });
            return result?.code ? { code: result.code, map: JSON.stringify(result.map) } : null;
          },
        },
      },
      withZephyr({ mfConfig }),
    ],
    server: { port, strictPort: true, origin: 'http://localhost:' + port },
  });
}
