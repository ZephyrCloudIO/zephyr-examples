import { localEntries } from './entries';

async function start() {
  if (import.meta.env.DEV && location.hostname === 'localhost') {
    // Limit Zephyr's development overrides to this tab on the local server.
    try {
      const manifest = await fetch('/zephyr-manifest.json');
      const { dependencies } = await manifest.json();
      for (const [name, url] of Object.entries(localEntries)) {
        const uid = dependencies[name]?.application_uid;
        if (uid) sessionStorage.setItem(uid, url);
      }
    } catch (error) {
      console.warn('Could not set local provider URLs.', error);
    }
  }
  await import('./bootstrap');
}

void start();
