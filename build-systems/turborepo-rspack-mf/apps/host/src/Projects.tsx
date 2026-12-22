import { Button, Dialog } from '@repo/ui/components';
import { Component, type ReactNode, Suspense, useEffect, useState } from 'react';

const projects = {
  host: {
    name: 'turbo_store_host',
    owner: 'Storefront',
    scope: 'Navigation, cart state and account controls',
    change: 'Turborepo runs the two remote tasks in parallel. The host waits for both tasks.',
    url: async () => window.location.origin,
  },
  catalog: {
    name: 'turbo_catalog',
    owner: 'Merchandising',
    scope: 'Campaign, search, product details and recommendations',
    change: 'Change the product grid or filters without rebuilding checkout.',
    url: async () => (await import('turbo_catalog/Hero')).deployment,
  },
  checkout: {
    name: 'turbo_checkout',
    owner: 'Commerce',
    scope: 'Quantities, discounts, order review and confirmation',
    change: 'Change the discount or order summary without rebuilding the catalog.',
    url: async () => (await import('turbo_checkout/Checkout')).deployment,
  },
};

export type Project = keyof typeof projects;
type RemoteName = Exclude<Project, 'host'>;
export const names = Object.keys(projects) as Project[];

type Props = {
  name: RemoteName;
  children: ReactNode;
  id?: string;
  className?: string;
  preview: boolean;
  inspect: (name: Project) => void;
};

class Boundary extends Component<Pick<Props, 'name' | 'children'>> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (this.state.failed)
      return (
        <div className="none" role="alert">
          The {this.props.name} remote is unavailable.{' '}
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    return this.props.children;
  }
}

export function Remote({ name, id, className = '', children, preview, inspect }: Props) {
  return (
    <section
      id={id}
      data-region={name}
      data-ds={preview ? 'v2' : 'v1'}
      className={`remote ${className}`}
    >
      <button type="button" className="tag" onClick={() => inspect(name)}>
        {projects[name].name} · {preview ? 'Preview' : 'Production'} ↗
      </button>
      <Boundary name={name}>
        <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
      </Boundary>
    </section>
  );
}

export function Inspector({
  name,
  select,
  close,
  preview,
  toggle,
}: {
  name: Project;
  select: (name: Project) => void;
  close: () => void;
  preview: Record<RemoteName, boolean>;
  toggle: (name: RemoteName) => void;
}) {
  const project = projects[name];
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let active = true;
    setUrl(undefined);
    project.url().then(
      (value) => {
        if (active) setUrl(value);
      },
      () => {
        if (active) setUrl(null);
      },
    );
    return () => {
      active = false;
    };
  }, [project]);
  return (
    <Dialog title="Turborepo projects" close={close}>
      <div className="choices">
        {names.map((item) => (
          <button
            type="button"
            key={item}
            aria-pressed={item === name}
            onClick={() => select(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="project">
        <h3>
          {project.name} · apps/{name}
        </h3>
        <p>
          <strong>{project.owner}</strong> · {project.scope}
        </p>
        <div>
          <b>{url?.startsWith('http:') ? 'Development server' : 'Zephyr deployment'}</b>
          <br />
          {url ? (
            <a href={url} target="_blank" rel="noreferrer">
              {url} ↗
            </a>
          ) : url === null ? (
            'Unavailable'
          ) : (
            'Loading…'
          )}
        </div>
        <code>pnpm turbo run build --filter={project.name}</code>
        <p>{project.change}</p>
        {name !== 'host' && (
          <>
            <Button aria-pressed={preview[name]} onClick={() => toggle(name)}>
              {preview[name] ? 'Restore' : 'Preview'} {name} styles
            </Button>
            <small>This demo changes only this page. It does not deploy code.</small>
          </>
        )}
      </div>
    </Dialog>
  );
}
