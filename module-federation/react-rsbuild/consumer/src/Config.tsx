import { useEffect, useState } from 'react';
import { host, remotes, shared } from '../../shared/federation';
import { local, resolveEntries } from './entries';

export function Config() {
  const [entries, setEntries] = useState<Record<string, string>>();
  useEffect(() => {
    resolveEntries().then(setEntries);
  }, []);
  return (
    <>
      <p>Rsbuild host · {local ? 'Development entries' : 'Zephyr deployments'}</p>
      <pre>
        {JSON.stringify(
          {
            host: { name: host, url: location.origin },
            bundler: 'Rsbuild',
            remotes: Object.fromEntries(
              Object.entries(remotes).map(([name, { label, modules }]) => [
                name,
                { region: label, modules, entry: entries?.[name] ?? 'Loading…' },
              ])
            ),
            shared,
          },
          null,
          2
        )}
      </pre>
    </>
  );
}
