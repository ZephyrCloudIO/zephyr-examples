import { Component, type ReactNode } from 'react';
import type { Kit, Region, Version } from '../../shared/contracts';

type Props = {
  name: Region;
  ui: Kit;
  children: ReactNode;
  id?: string;
  className?: string;
};

class Boundary extends Component<Pick<Props, 'name' | 'children'>> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed || !this.props.children)
      return (
        <div className="none" role="alert">
          The {this.props.name} remote is unavailable.{' '}
          <button onClick={() => window.location.reload()}>Reload page</button>
        </div>
      );
    return this.props.children;
  }
}

export function Tag({ name, version }: { name: Region | 'host'; version: Version }) {
  return (
    <span className="tag">
      {name} · {name === 'host' ? 'Vite' : 'Rsbuild'} · ds@{version === 'v1' ? '1.4' : '2.0'}
    </span>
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
      <Boundary name={name}>{children}</Boundary>
    </section>
  );
}
