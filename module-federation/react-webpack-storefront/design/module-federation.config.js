module.exports = {
  name: 'webpack_store_design',
  filename: 'remoteEntry.js',
  exposes: {
    './v1': './src/v1',
    './v2': './src/v2',
  },
};
