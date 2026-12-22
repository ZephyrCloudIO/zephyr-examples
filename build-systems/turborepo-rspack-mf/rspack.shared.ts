import { type ModuleFederationPluginOptions, rspack } from '@rspack/core';
import { ReactRefreshRspackPlugin } from '@rspack/plugin-react-refresh';
import { withZephyr } from 'zephyr-rspack-plugin';

const isDev = process.env.NODE_ENV === 'development';

export function configure(
  context: string,
  port: number,
  federation: ModuleFederationPluginOptions,
) {
  return withZephyr()({
    context,
    entry: './src/main.tsx',
    devtool: isDev ? 'eval-cheap-module-source-map' : false,
    output: { uniqueName: federation.name, publicPath: 'auto' },
    devServer: { port, historyApiFallback: true, headers: { 'Access-Control-Allow-Origin': '*' } },
    resolve: { extensions: ['...', '.ts', '.tsx'] },
    lazyCompilation: false,
    experiments: { css: true },
    module: {
      rules: [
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
      new rspack.HtmlRspackPlugin({ template: './index.html' }),
      isDev && new ReactRefreshRspackPlugin(),
      new rspack.container.ModuleFederationPlugin(federation),
    ],
  });
}
