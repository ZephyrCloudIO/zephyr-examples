import { host, remotes, shared } from '../../federation';

const localEntry =
  process.env.NODE_ENV === 'development' && location.hostname === 'localhost'
    ? require('../../dev').localEntry
    : null;

export const local = Boolean(localEntry);

async function dependencies() {
  const response = await fetch('/zephyr-manifest.json');
  if (!response.ok) throw new Error('Zephyr manifest unavailable');
  return (await response.json()).dependencies;
}

// Without a Zephyr dependency, Webpack already uses the configured development entry.
export async function setLocalEntries() {
  const deployments = await dependencies();
  for (const remote of remotes) {
    const uid = deployments[remote.name]?.application_uid;
    if (uid) sessionStorage.setItem(uid, localEntry(remote));
  }
}

export async function readConfig() {
  const deployments = local ? {} : await dependencies();
  const entries = remotes.map(remote => {
    const deployment = deployments[remote.name];
    const override = deployment && sessionStorage.getItem(deployment.application_uid);
    const entry = local ? localEntry(remote) : override || deployment?.remote_entry_url;
    return [
      remote.name,
      {
        modules: Object.keys(remote.exposes),
        entry: entry ?? 'Unavailable',
        ...(override && { source: 'Tab override' }),
      },
    ];
  });
  return {
    bundler: 'Webpack 5',
    host: { name: host, url: location.origin },
    remotes: Object.fromEntries(entries),
    shared,
  };
}
