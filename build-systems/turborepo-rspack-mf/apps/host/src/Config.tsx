import { Dialog } from '@repo/ui/components';
import type { Region } from '@repo/ui/contracts';
import { useEffect, useState } from 'react';

const projects = {
  host: {
    name: 'turbo_store_host',
    owner: 'Storefront',
    scope: 'Navigation, layout, footer and shared cart state',
    modules: 'Host',
    url: async () => window.location.origin,
  },
  catalog: {
    name: 'turbo_catalog',
    owner: 'Merchandising',
    scope: 'Hero, search, filters, product grid and campaign',
    modules: './Hero, ./Catalog, ./Campaign',
    url: async () => (await import('remote_catalog/Hero')).deployment,
  },
  product: {
    name: 'turbo_product',
    owner: 'Product experience',
    scope: 'Recommendations, product photos and options',
    modules: './Recommendations, ./ProductDetail',
    url: async () => (await import('remote_product/Recommendations')).deployment,
  },
  checkout: {
    name: 'turbo_checkout',
    owner: 'Commerce',
    scope: 'Cart, discounts and order confirmation',
    modules: './Checkout',
    url: async () => (await import('remote_checkout/Checkout')).deployment,
  },
  account: {
    name: 'turbo_account',
    owner: 'Identity',
    scope: 'Profile and release channels',
    modules: './Account',
    url: async () => (await import('remote_account/Account')).deployment,
  },
  design: {
    name: 'turbo_design',
    owner: 'Design systems',
    scope: 'Versioned buttons, cards and color tokens',
    modules: './v1, ./v2',
    url: async () => (await import('remote_design/v1')).deployment,
  },
};

type Project = keyof typeof projects;
function ProjectDetails({ name }: { name: Project }) {
  const project = projects[name];
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    project.url().then(setUrl, () => setUrl(null));
  }, [project]);
  return (
    <section className="project" data-project={name}>
      <h3>{project.name} · Rspack</h3>
      <p>
        {project.owner} owns apps/{name}.
      </p>
      <p>{project.scope}</p>
      <code>{project.modules}</code>
      <code>pnpm turbo run build --filter={project.name}</code>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {url.startsWith('https:') ? 'Zephyr deployment' : 'Development server'} ↗ {url}
        </a>
      ) : (
        <span>{url === null ? 'Unavailable' : 'Loading…'}</span>
      )}
    </section>
  );
}

export function Config({ first, close }: { first: Region | 'host'; close: () => void }) {
  const names = Object.keys(projects) as Project[];
  return (
    <Dialog title="Federation config" close={close}>
      <p>
        Turborepo uses task dependencies to build all five remotes before the host. Each remote can
        deploy independently.
      </p>
      <p>
        Split uses v1.4 for Production and v2.0 for Canary and Preview. Manage these demo channels
        under Account.
      </p>
      {[first, ...names.filter((name) => name !== first)].map((name) => (
        <ProjectDetails name={name} key={name} />
      ))}
    </Dialog>
  );
}
