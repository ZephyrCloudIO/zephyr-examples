const { container, HtmlRspackPlugin } = require('@rspack/core');
const { withZephyr } = require('zephyr-rspack-plugin');

// Each remote has its own entry, port, federation container and Zephyr application.
module.exports = (context, name, port, exposes) =>
  withZephyr()({
    context,
    entry: './src/index.ts',
    output: { uniqueName: name, publicPath: 'auto' },
    devServer: { port, headers: { 'Access-Control-Allow-Origin': '*' } },
    lazyCompilation: false,
    experiments: { css: true },
    resolve: { extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'] },
    module: {
      rules: [
        { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          loader: 'builtin:swc-loader',
          options: {
            jsc: {
              parser: { syntax: 'typescript', tsx: true },
              transform: { react: { runtime: 'automatic' } },
              target: 'es2020',
            },
          },
        },
      ],
    },
    plugins: [
      new container.ModuleFederationPlugin({
        name,
        filename: 'remoteEntry.js',
        exposes,
        shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      }),
      new HtmlRspackPlugin({ template: '../shared/remote.html' }),
    ],
  });
