import { getInstance } from '@module-federation/enhanced/runtime';
import { host, remotes, shared } from '../../federation';

export function Config() {
  const loaded = getInstance()?.options.remotes ?? [];
  function script(name, filename) {
    const entry = loaded.find(remote => remote.name === name)?.entry;
    if (!entry) return 'Unavailable';
    // Zephyr can resolve the manifest. The entry script sits beside it.
    return entry.endsWith('/mf-manifest.json') ? new URL(filename, entry).href : entry;
  }
  const config = {
    bundler: 'Webpack 5',
    host: { name: host, url: location.origin },
    remotes: Object.fromEntries(
      remotes.map(({ name, exposes, filename }) => [
        name,
        {
          modules: Object.keys(exposes),
          entry: script(name, filename),
        },
      ]),
    ),
    shared,
  };
  return (
    <>
      <p>
        Webpack host ·{' '}
        {process.env.NODE_ENV === 'development' ? 'Development entries' : 'Zephyr deployments'}
      </p>
      <pre>{JSON.stringify(config, null, 2)}</pre>
    </>
  );
}
