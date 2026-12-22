import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { fixedNames, names, type Origins, type RemoteName } from '../../shared/remotes';
import { App } from './App';
import { createStoreRuntime, loadContainer, type Modules } from './federation';
import { RENDER_INFO_ID, type RenderInfo } from './render-info';
import { cohortFor, rolloutPercent } from './rollout';
import '../../shared/store.css';

declare const __BUILDS__: Record<RemoteName, { url: string }> & { candidate?: { url: string } };

// The browser demo can select only the two product builds pinned by Vite.
function browserInfo(): RenderInfo {
  const query = new URLSearchParams(location.search);
  const builds = __BUILDS__;
  const requested = query.get('bucket');
  const bucket = requested && /^\d{1,2}$/.test(requested) ? Number(requested) : 12;
  const percent = builds.candidate ? rolloutPercent(query.get('percent')) : 0;
  const preview = !!builds.candidate && query.get('preview') === 'candidate';
  const cohort = cohortFor(bucket, percent, preview);
  return {
    runtime: 'Browser only',
    hostOrigin: location.origin,
    origins: Object.fromEntries(fixedNames.map(key => [key, builds[key].url])) as Origins,
    unavailable: [],
    cohort,
    bucket,
    percent,
    preview,
    release: import.meta.env.DEV ? 'development build' : `${cohort} build`,
    remoteOrigin: cohort === 'candidate' ? builds.candidate!.url : builds.product.url,
  };
}

async function start() {
  const root = document.getElementById('root')!;
  const serialized = document.getElementById(RENDER_INFO_ID)?.textContent;
  const info: RenderInfo = serialized ? JSON.parse(serialized) : browserInfo();
  const runtime = createStoreRuntime();
  const entries = await Promise.all(
    names.map(async key => {
      const origin = key === 'product' ? info.remoteOrigin : info.origins[key];
      if (!origin || info.unavailable.includes(key)) return [key, undefined];
      try {
        return [key, await loadContainer(runtime, key, origin)];
      } catch (error) {
        console.warn(`Cannot load ${key}:`, error);
        return [key, undefined];
      }
    })
  );
  const modules = Object.fromEntries(entries) as Partial<Modules>;
  const missing = names.filter(key => !modules[key]);
  // Never hydrate different markup if a remote failed between SSR and startup.
  const clientFallback = !!serialized && missing.length !== info.unavailable.length;
  const app = (
    <StrictMode>
      <App
        info={{ ...info, unavailable: missing, clientFallback }}
        modules={modules}
        browserDemo={!serialized}
      />
    </StrictMode>
  );

  if (serialized && !clientFallback) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

void start();
