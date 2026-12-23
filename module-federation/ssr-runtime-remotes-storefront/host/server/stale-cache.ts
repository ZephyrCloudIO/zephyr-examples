// Only the stable and candidate selectors use this cache. After the TTL, serve
// the last working build while a single request refreshes the selector.
export class StaleCache<T> {
  readonly #entries = new Map<string, Entry<T>>();
  readonly #ttlMs: number;

  constructor(ttlMs: number) {
    this.#ttlMs = ttlMs;
  }

  get(key: string, load: () => Promise<T>): Promise<T> {
    let entry = this.#entries.get(key);
    if (!entry) {
      entry = { expiresAt: 0 };
      this.#entries.set(key, entry);
    }

    if (!entry.pending && entry.expiresAt <= Date.now()) {
      entry.pending = this.#refresh(key, entry, load);
    }

    return entry.value === undefined ? entry.pending! : Promise.resolve(entry.value);
  }

  async #refresh(key: string, entry: Entry<T>, load: () => Promise<T>): Promise<T> {
    try {
      entry.value = await load();
    } catch (error) {
      if (entry.value === undefined) throw error;
      console.warn(`Zephyr unreachable, still using the last good response for ${key}:`, error);
    } finally {
      entry.pending = undefined;
    }
    entry.expiresAt = Date.now() + this.#ttlMs;
    return entry.value;
  }
}

interface Entry<T> {
  value?: T;
  expiresAt: number;
  /** The refresh in flight, shared by every request that arrives meanwhile. */
  pending?: Promise<T>;
}
