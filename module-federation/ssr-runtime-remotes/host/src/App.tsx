import { useEffect, useState } from 'react';
import { Store } from '../../shared/Store';
import type { ProductCardComponent } from './federation';
import type { RenderInfo } from './render-info';

export function App({
  info,
  ProductCard,
  browserDemo = false,
}: {
  info: RenderInfo;
  ProductCard: ProductCardComponent | null;
  browserDemo?: boolean;
}) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
    // The direct URL has an empty root until the remote loads.
    if (browserDemo && location.hash === '#release') {
      document.getElementById('release')?.scrollIntoView();
    }
  }, [browserDemo]);

  const mode = browserDemo ? 'Browser only' : 'Fastify SSR';
  const status = ProductCard ? info.cohort : 'unavailable';
  return (
    <Store Card={ProductCard} status={`${mode} · ${status}`}>
      <div>
        <h2>
          Product card release · <span className="good">{status}</span>
        </h2>
        <p>
          {browserDemo
            ? 'Browser only · No Fastify server'
            : `${info.runtime} · ${hydrated ? 'Hydrated' : 'Server HTML'}`}
          {' · '}
          {info.preview ? 'Preview' : `${info.percent}% canary`} · Bucket {info.bucket}
        </p>
        {browserDemo && !import.meta.env.DEV && (
          <p>Buckets below the canary percentage get Quick add.</p>
        )}
        {info.remoteOrigin && <a href={info.remoteOrigin}>Open {info.release} ↗</a>}
      </div>
      {browserDemo && !import.meta.env.DEV && (
        <form action="#release" method="get" aria-label="Test a canary release">
          <label>
            Canary %
            <input
              type="number"
              name="percent"
              min="0"
              max="100"
              defaultValue={info.percent}
              required
            />
          </label>
          <label>
            Bucket
            <input
              type="number"
              name="bucket"
              min="0"
              max="99"
              defaultValue={info.bucket}
              required
            />
          </label>
          <button className="btn main">Apply rollout</button>
          <button className="btn" name="preview" value="candidate">
            Preview candidate
          </button>
          <a href={`?percent=0&bucket=${info.bucket}#release`}>Roll back</a>
        </form>
      )}
    </Store>
  );
}
