import { dependencies, local } from './entries';
import { localEntries } from '../../shared/federation';

async function start() {
  if (local) {
    // Override the Zephyr entries only in this development tab.
    const manifest = await dependencies();
    for (const [name, url] of Object.entries(localEntries)) {
      const uid = manifest[name]?.application_uid;
      if (uid) sessionStorage.setItem(uid, url);
    }
  }
  await import('./bootstrap');
}

void start();
