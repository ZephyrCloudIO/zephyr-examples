const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('@module-federation/enhanced/webpack');
const { withZephyr } = require('zephyr-webpack-plugin');
const { host, shared } = require('./federation');
const { ports } = require('./dev');

const config = require(path.resolve('module-federation.config.js'));
const isHost = config.name === host;

module.exports = withZephyr()({
  entry: isHost ? './src/index.js' : './src/App.js',
  output: { publicPath: 'auto', clean: true },
  devServer: {
    port: ports[config.name],
    allowedOrigins: [`http://localhost:${ports[host]}`],
  },
  module: {
    rules: [
      { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        loader: 'esbuild-loader',
        options: { loader: 'jsx', jsx: 'automatic' },
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      ...config,
      dts: false,
      shared,
      experiments: { asyncStartup: true },
    }),
    new HtmlWebpackPlugin({
      template: '../shared/index.html',
      title: isHost ? 'Zephyr Store' : config.name,
    }),
  ],
});
