const { withZephyr } = require('zephyr-webpack-plugin');
const storefront = require('../storefront');
const federation = require('./module-federation.config');

module.exports = withZephyr()(storefront(federation));
