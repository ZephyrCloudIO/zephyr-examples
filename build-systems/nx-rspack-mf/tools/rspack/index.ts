import { type Configuration, type ModuleFederationPluginOptions, rspack } from '@rspack/core';
import { ReactRefreshRspackPlugin } from '@rspack/plugin-react-refresh';
export { withZephyr } from 'zephyr-rspack-plugin';

const isDev = process.env.NODE_ENV === 'development';

export function configure(port: number, federation: ModuleFederationPluginOptions): Configuration {
  return {
    entry: './src/main.ts',
    devtool: isDev ? 'eval-cheap-module-source-map' : false,
    output: { uniqueName: federation.name, publicPath: 'auto' },
    devServer: { port, historyApiFallback: true, headers: { 'Access-Control-Allow-Origin': '*' } },
    resolve: { extensions: ['...', '.ts', '.tsx'] },
    // Zephyr serves static previews without the Rspack lazy compilation endpoint.
    lazyCompilation: false,
    module: {
      rules: [
        { test: /\.css$/, type: 'css' },
        { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
        {
          test: /\.tsx?$/,
          loader: 'builtin:swc-loader',
          options: {
            jsc: {
              parser: { syntax: 'typescript', tsx: true },
              transform: { react: { runtime: 'automatic', development: isDev, refresh: isDev } },
              target: 'es2020',
            },
          },
        },
      ],
    },
    plugins: [
      new rspack.HtmlRspackPlugin({ template: './src/index.html' }),
      isDev && new ReactRefreshRspackPlugin(),
      new rspack.container.ModuleFederationPlugin({
        ...federation,
        filename: 'remoteEntry.js',
        shared: {
          react: { singleton: true, requiredVersion: '^19.3.1' },
          'react-dom': { singleton: true, requiredVersion: '^19.3.1' },
        },
      }),
    ],
  };
}
