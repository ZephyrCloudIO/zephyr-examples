module.exports = {
  name: 'webpack_store_account',
  filename: 'remoteEntry.js',
  exposes: {
    './Account': './src/Account',
  },
};
