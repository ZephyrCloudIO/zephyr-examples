module.exports = {
  name: 'webpack_store_catalog',
  filename: 'remoteEntry.js',
  exposes: {
    './Hero': './src/Hero',
    './Catalog': './src/Catalog',
    './Campaign': './src/Campaign',
  },
};
