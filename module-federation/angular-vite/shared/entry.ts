// ES modules report the URL of their own chunk, even when the host imports them.
export const entry = new URL(import.meta.url).origin + '/remoteEntry.js';
