import { remotes } from './entries';

declare const process: { env: { NODE_ENV: string } };

async function start() {
  // Use Zephyr's session overrides only on the development server.
  if (process.env.NODE_ENV === 'development' && location.hostname === 'localhost') {
    const manifest = await fetch('/zephyr-manifest.json')
      .then(response => response.ok ? response.json() : null)
      .catch(() => null);
    for (const [name, entry] of Object.entries(remotes)) {
      const uid = manifest?.dependencies?.[name]?.application_uid;
      if (uid) sessionStorage.setItem(uid, entry);
    }
  }
  await import('./bootstrap');
}

void start();
