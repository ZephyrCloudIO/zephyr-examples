import { Component, Suspense, type ReactNode } from 'react';
import type { Region, Version } from 'zephyr-examples-storefront/react';

type Props = {
  name: Region;
  version: Version;
  children: ReactNode;
  id?: string;
  className?: string;
  route?: boolean;
  retry?: () => Promise<void> | undefined;
};

class Boundary extends Component<Pick<Props, 'name' | 'children' | 'retry'>> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <div className="none" role="alert">
          The {this.props.name} remote is unavailable.{' '}
          <button
            onClick={async () => {
              await this.props.retry?.();
              this.setState({ failed: false });
            }}
          >
            Retry
          </button>
        </div>
      );
    return this.props.children;
  }
}

export function Tag({ name, version }: { name: Region | 'host'; version: Version }) {
  return (
    <span className="tag">
      {name} · Rsbuild · ds@{version === 'v1' ? '1.4' : '2.0'}
    </span>
  );
}

export function Remote({ name, version, id, className = '', route, retry, children }: Props) {
  return (
    <section id={id} data-region={name} data-ds={version} className={'remote ' + className}>
      <Tag name={name} version={version} />
      {route ? (
        children
      ) : (
        <Boundary name={name} retry={retry}>
          <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
        </Boundary>
      )}
    </section>
  );
}
