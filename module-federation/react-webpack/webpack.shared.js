const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('@module-federation/enhanced/webpack');
const { withZephyr } = require('zephyr-webpack-plugin');

module.exports = (config, port) =>
  withZephyr()({
    entry: './src/index.js',
    output: { publicPath: 'auto', uniqueName: config.name, clean: true },
    devServer: { port, headers: { 'Access-Control-Allow-Origin': '*' } },
    module: {
      rules: [
        { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
        { test: /\.css$/, use: ['style-loader', 'css-loader'] },
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          loader: 'babel-loader',
          options: { presets: [['@babel/preset-react', { runtime: 'automatic' }]] },
        },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        ...config,
        dts: false,
        shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      }),
      new HtmlWebpackPlugin({
        template: '../shared/index.html',
        title: config.name === 'webpack_store_host' ? 'Zephyr Store' : 'Store remote',
      }),
    ],
  });
