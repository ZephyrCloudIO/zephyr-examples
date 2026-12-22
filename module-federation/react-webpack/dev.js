const { host } = require('./federation');

const ports = {
  [host]: 7320,
  webpack_store_catalog: 7321,
  webpack_store_product: 7322,
  webpack_store_checkout: 7323,
  webpack_store_account: 7324,
  webpack_store_design: 7325,
};

function localEntry({ name, filename }) {
  return `http://localhost:${ports[name]}/${filename}`;
}

module.exports = { localEntry, ports };
