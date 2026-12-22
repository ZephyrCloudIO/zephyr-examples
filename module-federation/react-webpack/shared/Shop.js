import { Component, Suspense, useState } from 'react';
import { Dialog } from './Dialog';
import { products } from './products';

class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="none" role="alert">
          Could not load {this.props.name}.{' '}
          <button onClick={() => window.location.reload()}>Reload page</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Region({ name, children, ...props }) {
  return (
    <section {...props} data-region="remote">
      <span className="tag">app2 · ./{name}</span>
      <Boundary name={name}>
        <Suspense fallback={<p role="status">Loading {name}…</p>}>{children}</Suspense>
      </Boundary>
    </section>
  );
}

// The host passes lazy imports. The standalone remote passes its local components.
export default function Shop({ Catalog, ProductDetail, Checkout, cart }) {
  const [selected, setSelected] = useState(null);

  function add(product, option) {
    cart.add(product, option);
    setSelected(null);
    document.getElementById('cart').scrollIntoView({ block: 'nearest' });
  }

  return (
    <main className="body">
      <Region name="Catalog" id="products">
        <Catalog products={products} open={setSelected} />
      </Region>
      <Region name="Checkout" id="cart" className="panel">
        <Checkout {...cart} />
      </Region>
      {selected && (
        <Dialog title={selected.name} close={() => setSelected(null)}>
          <Region name="ProductDetail">
            <ProductDetail product={selected} add={add} />
          </Region>
        </Dialog>
      )}
    </main>
  );
}
