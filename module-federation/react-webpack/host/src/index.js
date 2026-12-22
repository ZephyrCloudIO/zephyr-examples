import { local, setLocalEntries } from './deployments';

async function start() {
  if (local) {
    try {
      await setLocalEntries();
    } catch (error) {
      console.warn('Could not set local store remotes.', error);
    }
  }
  await import('./bootstrap');
}

start();
