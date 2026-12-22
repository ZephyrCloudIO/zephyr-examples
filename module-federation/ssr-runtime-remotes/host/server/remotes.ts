/**
 * Decides which build of the product card remote renders a request, and loads
 * that build from Zephyr with the Module Federation runtime.
 *
 * The browser then loads the browser build of the same Zephyr version (see
 * src/entry-client.tsx), so the markup it hydrates always matches the server's.
 */
import { randomInt } from 'node:crypto';
import host from './zephyr-deployment.json';
import { fixedNames, type FixedName, type Origins } from '../../shared/remotes';
import { cohortFor, rolloutPercent, type Cohort } from '../src/rollout';
import { createStoreRuntime, loadContainer, type Modules } from '../src/federation';
import { StaleCache } from './stale-cache';

const { product: stable, candidate } = host.builds;
export const DEFAULT_ZEPHYR_API = 'https://api.zephyr-cloud.io';
const DEFAULT_ALLOWED_HOSTS = 'zephyrcloud.app';
const RESOLVE_TTL_MS = 15_000;
const LOAD_TIMEOUT_MS = 10_000;
const MAX_LOADED_BUILDS = 4;

export interface RolloutConfig {
  /** Zephyr environment, tag, or semver range most visitors get. Unset = the pinned build. */
  REMOTE_SELECTOR?: string;
  /** Optional override for the pinned candidate. */
  CANDIDATE_SELECTOR?: string;
  CANDIDATE_PERCENT?: string;
  /** Let `x-zephyr-preview: candidate` force the candidate cohort. */
  ALLOW_PREVIEW?: string;
  ZEPHYR_API?: string;
  /** Comma-separated hosts this server may run remote code from. */
  ALLOWED_REMOTE_HOSTS?: string;
}

export interface RemoteRelease {
  cohort: Cohort;
  /** How the build was chosen: "pinned build" or a Zephyr selector. */
  label: string;
  /** Immutable Zephyr origin of the build. */
  origin: string;
  product: Modules['product'];
}

/**
 * Every visitor gets a bucket from 0 to 99, kept in a cookie, so a canary at 10%
 * shows the candidate to the same 10% of visitors on every request.
 */
export function chooseCohort(
  headers: Headers,
  config: RolloutConfig
): { cohort: Cohort; bucket: number; percent: number; preview: boolean; setCookie?: string } {
  const saved = headers.get('cookie')?.match(/(?:^|;\s*)ze_bucket=(\d{1,2})(?:;|$)/)?.[1];
  const bucket = saved === undefined ? randomInt(100) : Number(saved);
  const setCookie =
    saved === undefined
      ? `ze_bucket=${bucket}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly`
      : undefined;

  const preview =
    config.ALLOW_PREVIEW === 'true' && headers.get('x-zephyr-preview') === 'candidate';
  const percent = rolloutPercent(config.CANDIDATE_PERCENT);
  return { cohort: cohortFor(bucket, percent, preview), bucket, percent, preview, setCookie };
}

/**
 * The product card build for a cohort. A candidate that can't be resolved or
 * loaded falls back to stable, so a broken release never takes the page down.
 */
export async function getRelease(cohort: Cohort, config: RolloutConfig): Promise<RemoteRelease> {
  if (cohort === 'candidate') {
    try {
      return await loadRelease('candidate', config.CANDIDATE_SELECTOR, config);
    } catch (error) {
      console.warn(
        `Candidate "${config.CANDIDATE_SELECTOR || 'pinned'}" unavailable, serving stable:`,
        error
      );
    }
  }
  return loadRelease('stable', config.REMOTE_SELECTOR, config);
}

const pinned = { stable, candidate };
const releases = new StaleCache<{ origin: string; product: Modules['product'] }>(RESOLVE_TTL_MS);

async function loadRelease(
  cohort: Cohort,
  selector: string | undefined,
  config: RolloutConfig
): Promise<RemoteRelease> {
  if (!selector) {
    // Lockstep: the remote build this host was built and tested with.
    const pinnedOrigin = new URL(pinned[cohort].url).origin;
    const product = await loadBuild(pinnedOrigin, config);
    return { cohort, label: 'pinned build', origin: pinnedOrigin, product };
  }

  // Re-resolved every 15 seconds, so a release or rollback in Zephyr reaches this
  // server without a deploy. If Zephyr is unreachable, or the build it now points
  // to fails to load, the last build that worked keeps serving.
  const { origin, product } = await releases.get(selector, async () => {
    const origin = await resolveSelector(selector, config.ZEPHYR_API || DEFAULT_ZEPHYR_API);
    return { origin, product: await loadBuild(origin, config) };
  });
  return { cohort, label: selector, origin, product };
}

/**
 * Zephyr's public resolver is the same endpoint the bundler plugins use for
 * `zephyr:dependencies`. `url_mode=version` returns the immutable version URL
 * behind an environment, tag, or semver range.
 */
async function resolveSelector(selector: string, apiBase: string): Promise<string> {
  const url = new URL('/v2/builder-public-api/resolve', apiBase);
  url.searchParams.set('name', stable.applicationUid);
  url.searchParams.set('version', selector);
  url.searchParams.set('url_mode', 'version');

  // A hanging connection should count as a failure, not hold a refresh open.
  const response = await fetch(url, { signal: AbortSignal.timeout(5_000) });
  if (!response.ok) {
    throw new Error(
      `Zephyr could not resolve ${stable.applicationUid}@${selector}: ${response.status}`
    );
  }

  const { value } = (await response.json()) as { value: { default_url: string | null } | null };
  if (!value?.default_url) {
    throw new Error(`Zephyr returned no URL for ${stable.applicationUid}@${selector}`);
  }
  return new URL(value.default_url).origin;
}

// One federation runtime for the whole server, with the host's React shared.
const federation = createStoreRuntime();
const fixed = new Map<FixedName, Promise<Modules[FixedName]>>();
export const origins = Object.fromEntries(
  fixedNames.map(key => [key, host.builds[key].url])
) as Origins;

// One promise per fixed deployment. Failed loads are retried on the next request.
export async function loadFixed(config: RolloutConfig) {
  const entries = await Promise.all(
    fixedNames.map(async key => {
      try {
        const origin = origins[key];
        assertAllowedOrigin(origin, config.ALLOWED_REMOTE_HOSTS || DEFAULT_ALLOWED_HOSTS);
        let pending = fixed.get(key);
        if (!pending) {
          pending = loadContainer(federation, key, origin, true);
          fixed.set(key, pending);
          pending.catch(() => fixed.delete(key));
        }
        return [key, await withTimeout(pending, LOAD_TIMEOUT_MS)];
      } catch (error) {
        console.warn(`Cannot load ${key}:`, error);
        return [key, undefined];
      }
    })
  );
  return Object.fromEntries(entries) as Partial<Omit<Modules, 'product'>>;
}

const builds = new Map<string, Promise<Modules['product']>>();
let previousLoad: Promise<unknown> = Promise.resolve();

/**
 * Loads the product modules from one build's Node container. A build never
 * changes, so each one loads once and every request after that reuses it.
 */
function loadBuild(origin: string, config: RolloutConfig): Promise<Modules['product']> {
  let build = builds.get(origin);
  if (!build) {
    assertAllowedOrigin(origin, config.ALLOWED_REMOTE_HOSTS || DEFAULT_ALLOWED_HOSTS);
    // The runtime tracks a remote by name, so builds of `ssr_product` load one at a time.
    const load = previousLoad.then(() => loadContainer(federation, 'product', origin, true));
    previousLoad = load.catch(() => undefined);
    // Never cache a failure: the next request should retry.
    load.catch(() => {
      if (builds.get(origin) === load) builds.delete(origin);
    });
    builds.set(origin, load);
    // Keep memory bounded on long-running servers: drop the build loaded first.
    if (builds.size > MAX_LOADED_BUILDS) builds.delete(builds.keys().next().value!);
    build = load;
  }
  // A hanging request to Zephyr must not hang the page. The load keeps going in
  // the background, and a later request picks it up.
  return withTimeout(build, LOAD_TIMEOUT_MS);
}

/** The server runs whatever code it loads, so only load it from hosts you trust. */
function assertAllowedOrigin(origin: string, allowedHosts: string) {
  const { protocol, hostname } = new URL(origin);
  const allowed = allowedHosts.split(',').map(host => host.trim());
  if (
    protocol !== 'https:' ||
    !allowed.some(host => host && (hostname === host || hostname.endsWith(`.${host}`)))
  ) {
    throw new Error(`Refusing to load remote code from ${origin}: not in ALLOWED_REMOTE_HOSTS`);
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_resolve, reject) => {
      setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms).unref();
    }),
  ]);
}
