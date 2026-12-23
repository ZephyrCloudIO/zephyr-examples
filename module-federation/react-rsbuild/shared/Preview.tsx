import { useState } from 'react';
import { Dialog, StoreLogo } from 'zephyr-examples-storefront/react';
import { render } from './standalone';
import type { Kit, Product } from './contracts';
import { products } from 'zephyr-examples-storefront/catalog';
import logo from 'zephyr-examples-storefront/assets/zephyr.svg';

function Preview({ ui }: { ui: Kit }) {
  const [selected, select] = useState<Product>();
  return (
    <main className="standalone remote" data-ds={ui.version}>
      <StoreLogo src={logo} />
      <h1>Design system · Rsbuild</h1>
      <h2>{ui.name}</h2>
      <div className="grid">
        {products.map(product => (
          <ui.Card key={product.sku} product={product} photo={product.image} open={select} />
        ))}
      </div>
      {selected && (
        <Dialog title={selected.name} close={() => select(undefined)}>
          <img src={selected.image.src} alt={selected.image.alt} />
          <p>{selected.description}</p>
          <ui.Button className="main" onClick={() => select(undefined)}>
            Back to collection
          </ui.Button>
        </Dialog>
      )}
    </main>
  );
}

export function renderPreview(ui: Kit) {
  render(<Preview ui={ui} />);
}
