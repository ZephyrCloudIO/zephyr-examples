import { pluginModuleFederation, type ModuleFederationOptions } from '@module-federation/rsbuild-plugin';
import { createConfig } from '@nx/angular-rsbuild';
import { withZephyr } from 'zephyr-rsbuild-plugin';
import pkg from './package.json';

export function storefront(port: number, app: ModuleFederationOptions) {
  return createConfig({
    options: {
      assets: [],
      devServer: { port },
      outputPath: './dist',
      styles: ['../shared/store.css'],
    },
    rsbuildConfigOverrides: {
      dev: { lazyCompilation: false },
      output: { assetPrefix: 'auto' },
      plugins: [
        pluginModuleFederation({
          ...app,
          dts: false,
          filename: 'remoteEntry.js',
          shareStrategy: 'loaded-first',
          shared: {
            '@angular/common': { singleton: true, strictVersion: true },
            '@angular/core': { singleton: true, strictVersion: true },
            '@angular/platform-browser': { singleton: true, strictVersion: true },
            'zephyr-examples-storefront/angular': {
              singleton: true,
              requiredVersion: pkg.dependencies['zephyr-examples-storefront'],
            },
            rxjs: { singleton: true },
          },
        }, { environment: 'browser' }),
        withZephyr(),
      ],
    },
  });
}
