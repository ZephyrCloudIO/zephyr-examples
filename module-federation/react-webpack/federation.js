// Webpack, the runtime inspector and browser tests use the same module definitions.
const remotes = [
  require('./catalog/module-federation.config'),
  require('./product/module-federation.config'),
  require('./checkout/module-federation.config'),
  require('./account/module-federation.config'),
  require('./design/module-federation.config'),
];

const host = 'webpack_store_host';
const shared = { react: { singleton: true }, 'react-dom': { singleton: true } };

module.exports = { host, remotes, shared };
