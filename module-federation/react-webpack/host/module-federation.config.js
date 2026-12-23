const { host, remotes } = require('../federation');
const { localEntry } = require('../dev');

const dev = process.env.npm_lifecycle_event === 'dev' || process.env.NODE_ENV === 'development';

module.exports = {
  name: host,
  shareStrategy: 'loaded-first',
  remotes: Object.fromEntries(
    remotes.map(remote => {
      const entry = dev ? localEntry(remote) : `/${remote.name}/${remote.filename}`;
      return [remote.name, `${remote.name}@${entry}`];
    }),
  ),
};
