import { localEntries } from '../../shared/federation';

type Dependency = { application_uid: string; remote_entry_url: string };

export const local = import.meta.env.DEV && location.hostname === 'localhost';
export const dependencies = () =>
  fetch('/zephyr-manifest.json')
    .then(async response => {
      if (!response.ok) throw new Error('Zephyr manifest unavailable');
      const manifest: { dependencies: Record<string, Dependency> } = await response.json();
      return manifest.dependencies;
    })
    .catch(() => ({}) as Record<string, Dependency>);

export async function resolveEntries() {
  const manifest = local ? undefined : await dependencies();
  return Object.fromEntries(
    Object.entries(localEntries).map(([name, url]) => {
      const dep = manifest?.[name];
      const entry = local ? new URL('remoteEntry.js', url).href : dep?.remote_entry_url;
      return [name, entry ?? 'Unavailable'];
    })
  );
}
