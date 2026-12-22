module.exports = {
  name: 'webpack_store_host',
  shareStrategy: 'loaded-first',
  remotes: {
    webpack_store_remote: 'webpack_store_remote@http://localhost:6442/remoteEntry.js',
  },
};
