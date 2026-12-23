import { useEffect, useState } from 'react';
import { Tag } from './Remote';
import type { Version } from '../../shared/contracts';
import type { RenderInfo } from './render-info';

export function Release({
  info,
  browserDemo,
  version,
}: {
  info: RenderInfo;
  browserDemo: boolean;
  version: Version;
}) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
    if (browserDemo && location.hash === '#release') {
      document.getElementById('release')?.scrollIntoView();
    }
  }, [browserDemo]);
  const stage = info.clientFallback ? 'Client fallback' : hydrated ? 'Hydrated' : 'Server HTML';
  const status = info.unavailable.includes('product') ? 'unavailable' : info.cohort;
  return (
    <section id="release" className="remote panel" data-region="host">
      <Tag name="host" version={version} />
      <div>
        <h2>
          Product card release · <span className="good">{status}</span>
        </h2>
        <p>
          {browserDemo
            ? 'Browser only · No Fastify server'
            : `${info.runtime} · ${stage}`}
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
    </section>
  );
}
