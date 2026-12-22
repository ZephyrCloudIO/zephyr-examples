module.exports = {
  name: 'webpack_store_remote',
  filename: 'remoteEntry.js',
  exposes: {
    './Catalog': './src/Catalog',
    './ProductDetail': './src/ProductDetail',
    './Checkout': './src/Checkout',
  },
};
