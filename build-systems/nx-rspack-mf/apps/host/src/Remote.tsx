import { Component, createContext, useContext, Suspense, type ReactNode } from 'react';
import type { Kit } from '@store/ui/tokens';
import type { Region, Version } from 'zephyr-examples-storefront/react';

export const InspectProject = createContext<(name: Region | 'host') => void>(() => undefined);
type Props = {
  name: Region;
  ui: Kit;
  children: ReactNode;
  id?: string;
  className?: string;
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

export function Tag({ name, version }: { name: Region | 'host'; version: Version }) {
  const inspect = useContext(InspectProject);
  return (
    <button type="button" className="tag" onClick={() => inspect(name)}>
      {name} · Rspack · ds@{version === 'v1' ? '1.4' : '2.0'}
    </button>
  );
}

export function Remote({ name, ui, id, className = '', children }: Props) {
  return (
    <section
      id={id}
      data-region={name}
      data-ds={ui.version}
      style={ui.tokens}
      className={'remote ' + className}
    >
      <Tag name={name} version={ui.version} />
      <Boundary name={name}>
        <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
      </Boundary>
    </section>
  );
}
