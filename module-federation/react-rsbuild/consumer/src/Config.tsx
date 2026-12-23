import { getInstance } from '@module-federation/runtime';
import { host, remotes, shared } from '../../shared/federation';

export function Config() {
  const active = getInstance()?.options.remotes ?? [];
  const config = {
    host: { name: host, url: location.origin },
    bundler: 'Rsbuild',
    remotes: Object.fromEntries(
      Object.entries(remotes).map(([name, { label, modules }]) => {
        const remote = active.find(item => item.name === name);
        const url = remote && 'entry' in remote ? remote.entry : '';
        const entry = /^https?:\/\//.test(url)
          ? new URL('remoteEntry.js', url).href
          : 'Unavailable';
        return [name, { region: label, modules, entry }];
      })
    ),
    shared,
  };
  return (
    <>
      <p>Rsbuild host · {import.meta.env.DEV ? 'Development entries' : 'Zephyr deployments'}</p>
      <pre>{JSON.stringify(config, null, 2)}</pre>
    </>
  );
}
