import { useEffect, useState } from 'react';

type Manifest = {
  name: string;
  remotes: { alias: string; moduleName: string; entry: string }[];
};

function isManifest(value: unknown): value is Manifest {
  if (!value || typeof value !== 'object' || !('name' in value) || typeof value.name !== 'string')
    return false;
  return (
    'remotes' in value &&
    Array.isArray(value.remotes) &&
    value.remotes.every(
      remote =>
        typeof remote?.alias === 'string' &&
        typeof remote.moduleName === 'string' &&
        typeof remote.entry === 'string' &&
        /^https?:\/\//.test(remote.entry)
    )
  );
}

export function FederationConfig() {
  const [manifest, setManifest] = useState<Manifest | null>();
  useEffect(() => {
    fetch('/mf-manifest.json')
      .then(response => (response.ok ? response.json() : null))
      .then(value => setManifest(isManifest(value) ? value : null))
      .catch(() => setManifest(null));
  }, []);

  return (
    <>
      <p>TanStack Router + Rsbuild · {window.location.pathname}</p>
      {manifest === null ? (
        <p role="alert">Federation manifest unavailable.</p>
      ) : !manifest ? (
        <p role="status">Loading manifest…</p>
      ) : (
        <div className="entries">
          <b>Host · Rsbuild · {manifest.name}</b>
          <a href="/mf-manifest.json">{window.location.origin}/mf-manifest.json</a>
          {Array.from(new Set(manifest.remotes.map(remote => remote.alias))).map(alias => {
            const entries = manifest.remotes.filter(remote => remote.alias === alias);
            const entry = entries[0].entry;
            const region = alias.replace(/^router_/, '');
            return (
              <div key={alias}>
                <b>{region === 'design' ? 'Design system' : region} · Rsbuild</b>
                <code>{entries.map(remote => alias + '/' + remote.moduleName).join(', ')}</code>
                {entry ? <a href={entry}>{entry}</a> : 'Entry unavailable'}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
