/// <reference types="vite/client" />
import { registerPlugins } from '@module-federation/runtime';
import { remotes } from './remotes';

type Dependency = { application_uid: string; remote_entry_url: string };

async function start() {
  const manifest = await fetch('/zephyr-manifest.json')
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
  const dependencies: Record<string, Dependency> = manifest?.dependencies ?? {};

  if (import.meta.env.DEV) {
    for (const { name, entry } of Object.values(remotes)) {
      const uid = dependencies[name]?.application_uid;
      if (uid) sessionStorage.setItem(uid, entry);
    }
  } else {
    // Vite registers lazy remotes separately. Resolve each one as it joins the runtime.
    registerPlugins([{
      name: 'zephyr-lazy-entries',
      beforeRegisterRemote(args) {
        const { remote } = args;
        const name = remote.alias ?? remote.name;
        if (name in remotes && 'entry' in remote) {
          const url = dependencies[name]?.remote_entry_url;
          if (!url) throw new Error('Missing Zephyr entry for ' + name);
          remote.entry = url;
        }
        return args;
      },
    }]);
  }
  await import('./bootstrap');
}

void start();
