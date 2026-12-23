import { useState } from 'react';
import { products } from 'zephyr-examples-storefront/server-catalog';
import { renderRemote, ui } from '../../shared/standalone';
import { useCart } from 'zephyr-examples-storefront/react';
import ProductCard, { build } from './ProductCard';
import ProductDetail from './ProductDetail';
import Recommendations from './Recommendations';

function App() {
  const cart = useCart(products, 'store-cart');
  const [selected, select] = useState(products[0]);
  return (
    <>
      <h2>Product card remote · {build}</h2>
      <div className="grid">
        <ProductCard product={selected} open={select} add={cart.add} ui={ui} />
        <section className="panel">
          <h2>{selected.name}</h2>
          <ProductDetail key={selected.sku} ui={ui} product={selected} add={cart.add} />
          <p role="status">{cart.count} items in cart</p>
        </section>
      </div>
      <section className="recs">
        <Recommendations
          products={products.filter(product => product !== selected)}
          ui={ui}
          open={select}
        />
      </section>
    </>
  );
}
renderRemote('Product · Rsbuild', <App />);
