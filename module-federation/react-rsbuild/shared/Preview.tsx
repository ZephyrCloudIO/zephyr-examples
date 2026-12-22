import { useState } from 'react';
import { Dialog } from './components';
import type { Kit, Product } from './contracts';
import { products } from './products';
import logo from './zephyr.svg';
import './store.css';

export default function Preview({ ui }: { ui: Kit }) {
  const [selected, select] = useState<Product>();
  return (
    <main className="standalone region" data-ds={ui.version}>
      <div className="logo">
        <span>
          <img src={logo} alt="" />
        </span>
        Zephyr Store
      </div>
      <h1>Design system · Rsbuild</h1>
      <h2>
        {ui.name} {ui.version === 'v1' ? 'v1.4' : 'v2.0'}
      </h2>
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
