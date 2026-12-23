const { host, remotes } = require('../federation');
const { localEntry } = require('../dev');

module.exports = {
  name: host,
  shareStrategy: 'loaded-first',
  remotes: Object.fromEntries(
    remotes.map(remote => [remote.name, `${remote.name}@${localEntry(remote)}`]),
  ),
};
