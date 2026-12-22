import { registerPlugins } from '@module-federation/runtime';
import { remotes } from './federation';

type Dependency = { application_uid: string; remote_entry_url: string };

async function start() {
  try {
    const response = await fetch('/zephyr-manifest.json');
    if (!response.ok) throw new Error('Manifest unavailable');
    const { dependencies = {} }: { dependencies?: Record<string, Dependency> } =
      await response.json();

    if (import.meta.env.DEV) {
      // The Zephyr runtime reads per-tab overrides by application UID.
      for (const { name, entry } of Object.values(remotes)) {
        const uid = dependencies[name]?.application_uid;
        if (uid) sessionStorage.setItem(uid, entry);
      }
    } else {
      // Vite registers lazy imports one at a time. Zephyr's first request only
      // sees the first registration, so resolve subsequent entries as they join.
      registerPlugins([
        {
          name: 'zephyr-lazy-entries',
          beforeRegisterRemote(args) {
            const { remote } = args;
            const dependency = dependencies[remote.alias ?? remote.name];
            if (dependency && 'entry' in remote) {
              remote.entry =
                sessionStorage.getItem(dependency.application_uid) ?? dependency.remote_entry_url;
            }
            return args;
          },
        },
      ]);
    }
  } catch (error) {
    console.warn('Could not initialize the Zephyr remote entries.', error);
  }
  await import('./bootstrap');
}

void start();
