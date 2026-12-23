import { Component, Suspense } from 'react';

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <div className="none" role="alert">
          The {this.props.name} remote is unavailable.{' '}
          <button onClick={() => window.location.reload()}>Reload page</button>
        </div>
      );
    return this.props.children;
  }
}

export function Tag({ name, version }) {
  return (
    <span className="tag">
      {name} · Webpack · ds@{version === 'v1' ? '1.4' : '2.0'}
    </span>
  );
}

export function Remote({ name, version, id, className = '', children }) {
  return (
    <section id={id} data-region={name} data-ds={version} className={'remote ' + className}>
      <Tag name={name} version={version} />
      <Boundary name={name}>
        <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
      </Boundary>
    </section>
  );
}
