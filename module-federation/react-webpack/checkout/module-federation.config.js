module.exports = {
  name: 'webpack_store_checkout',
  filename: 'remoteEntry.js',
  exposes: {
    './Checkout': './src/Checkout',
  },
};
