import { renderRemote } from '@repo/ui/standalone';
import { products } from 'zephyr-examples-storefront/catalog';
import v1 from './v1';
import v2 from './v2';

renderRemote(
  'Design system · Turborepo',
  <div className="grid samples">
    {[v1, v2].map((ui) => (
      <div key={ui.version} data-ds={ui.version} style={ui.tokens}>
        <h2>{ui === v1 ? 'Obsidian Emerald v1.4' : 'Aurora Precision v2.0'}</h2>
        <ui.Card
          product={products[0]}
          photo={products[0].image}
          open={(product) => window.location.assign(product.image.src)}
        />
      </div>
    ))}
  </div>,
);
