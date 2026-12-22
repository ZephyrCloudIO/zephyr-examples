// Zephyr reads per-tab remote overrides before it loads the first exposed module.
async function start() {
  if (process.env.NODE_ENV === 'development' && location.hostname === 'localhost') {
    try {
      const response = await fetch('/zephyr-manifest.json');
      const { dependencies } = await response.json();
      const uid = dependencies.webpack_store_remote?.application_uid;
      if (uid) {
        const { remotes } = require('../module-federation.config');
        sessionStorage.setItem(uid, remotes.webpack_store_remote.split('@')[1]);
      }
    } catch (error) {
      console.warn('Could not set the local store remote.', error);
    }
  }
  await import('./bootstrap');
}

start();
