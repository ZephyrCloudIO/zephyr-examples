import { createInstance } from '@module-federation/runtime';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { HOST_NAME, sharedReact, type ProductCardModule } from './federation';
import { RENDER_INFO_ID, type RenderInfo } from './render-info';
import { cohortFor, rolloutPercent } from './rollout';
import '../../shared/store.css';

declare const __PRODUCT_BUILDS__: { stable: string; candidate?: string };

const root = document.getElementById('root')!;
const serialized = document.getElementById(RENDER_INFO_ID)?.textContent;

/** Loads `product/ProductCard` from the browser build of one exact remote build. */
async function loadProductCard(remoteOrigin: string) {
  const federation = createInstance({
    name: HOST_NAME,
    remotes: [{ name: 'product', entry: `${remoteOrigin}/mf-manifest.json` }],
    shared: sharedReact,
  });
  const module = await federation.loadRemote<ProductCardModule>('product/ProductCard');
  if (!module) throw new Error(`product/ProductCard is missing from ${remoteOrigin}`);
  return module.default;
}

async function start() {
  if (serialized) {
    // Served by our SSR server: load the product card build the server rendered,
    // then adopt the existing markup.
    const info = JSON.parse(serialized) as RenderInfo;
    const ProductCard = info.remoteOrigin ? await loadProductCard(info.remoteOrigin) : null;
    hydrateRoot(
      root,
      <StrictMode>
        <App info={info} ProductCard={ProductCard} />
      </StrictMode>
    );
  } else {
    // Each navigation creates a fresh federation runtime. Only the two pins are trusted.
    const query = new URLSearchParams(location.search);
    const builds = __PRODUCT_BUILDS__;
    const requested = query.get('bucket');
    const bucket = requested && /^\d{1,2}$/.test(requested) ? Number(requested) : 12;
    const percent = builds.candidate ? rolloutPercent(query.get('percent')) : 0;
    const preview = !!builds.candidate && query.get('preview') === 'candidate';
    const cohort = cohortFor(bucket, percent, preview);
    const remoteOrigin = builds[cohort]!;
    const info: RenderInfo = {
      runtime: 'Browser only',
      cohort,
      release: import.meta.env.DEV ? 'development build' : `${cohort} build`,
      remoteOrigin,
      bucket,
      percent,
      preview,
    };
    const ProductCard = await loadProductCard(remoteOrigin).catch((error) => {
      console.error('Could not load product cards:', error);
      return null;
    });
    createRoot(root).render(
      <StrictMode>
        <App info={info} ProductCard={ProductCard} browserDemo />
      </StrictMode>
    );
  }
}

// If the remote can't load, the server-rendered page stays as it is, just not
// interactive.
start().catch((error: unknown) => console.error('Could not start the page:', error));
