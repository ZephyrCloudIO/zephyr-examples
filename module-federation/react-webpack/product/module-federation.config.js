module.exports = {
  name: 'webpack_store_product',
  filename: 'remoteEntry.js',
  exposes: {
    './ProductDetail': './src/ProductDetail',
    './Recommendations': './src/Recommendations',
  },
};
