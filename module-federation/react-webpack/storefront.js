const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('@module-federation/enhanced/webpack');
const { host, shared } = require('./federation');
const { ports } = require('./dev');

module.exports = function storefront(config) {
  const isHost = config.name === host;
  return {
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
  };
};
