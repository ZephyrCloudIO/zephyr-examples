import { loadRemote } from '@module-federation/runtime';

// Rspack caches a rejected import. Ask the federation runtime again on a router retry.
export function retryable<T>(id: string, first: () => Promise<T>) {
  let failed = false;
  return async () => {
    if (failed) {
      const remote = await loadRemote<T>(id);
      if (!remote) throw new Error(`Cannot load ${id}`);
      return remote;
    }
    try {
      return await first();
    } catch (error) {
      failed = true;
      throw error;
    }
  };
}
