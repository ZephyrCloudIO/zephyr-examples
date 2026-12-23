import { products } from 'zephyr-examples-storefront/catalog';
import { renderRemote, ui } from '../../shared/standalone';
import { useCart } from 'zephyr-examples-storefront/react';
import ProductDetail from './ProductDetail';

function App() {
  const cart = useCart(products, 'zephyr-store:router:cart');
  return (
    <section className="panel">
      <h2>{products[0].name}</h2>
      <ProductDetail ui={ui} product={products[0]} add={cart.add} />
      <p role="status">{cart.count} items in cart</p>
    </section>
  );
}
renderRemote('Product · Rsbuild', <App />);
