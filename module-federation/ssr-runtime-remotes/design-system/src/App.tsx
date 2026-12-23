import { renderRemote } from '../../shared/standalone';
import { products } from 'zephyr-examples-storefront/server-catalog';
import v1 from './v1';
import v2 from './v2';

renderRemote(
  'Design system · Rsbuild',
  <div className="grid">
    {[v1, v2].map(ui => (
      <div key={ui.version} data-ds={ui.version} style={ui.tokens}>
        <h2>{ui === v1 ? 'Obsidian Emerald v1.4' : 'Aurora Precision v2.0'}</h2>
        <ui.Card
          product={products[0]}
          photo={products[0].image}
          open={product => window.location.assign(product.image.src)}
        />
      </div>
    ))}
  </div>
);
