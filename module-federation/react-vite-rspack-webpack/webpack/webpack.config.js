const HtmlWebpackPlugin = require('html-webpack-plugin');
const { withZephyr } = require('zephyr-webpack-plugin');
const { ModuleFederationPlugin } = require('@module-federation/enhanced/webpack');

module.exports = withZephyr()({
  entry: './src/index.ts',
  output: { publicPath: 'auto', uniqueName: 'vite_webpack' },
  resolve: { extensions: ['.tsx', '.ts', '.jsx', '.js', '.json'] },
  devServer: { port: 8080, headers: { 'Access-Control-Allow-Origin': '*' } },
  module: {
    rules: [
      { test: /\.(webp|svg|woff2?)$/, type: 'asset/resource' },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: { configFile: require.resolve('./babel.config.json') },
        },
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: 'vite_webpack',
      filename: 'remoteEntry.js',
      exposes: { './Checkout': './src/Checkout.tsx' },
      shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
      dts: false,
    }),
    new HtmlWebpackPlugin({ template: '../shared/remote.html' }),
  ],
});
