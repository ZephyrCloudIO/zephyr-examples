import { useCart } from '@repo/ui/cart';
import { renderRemote, ui } from '@repo/ui/standalone';
import { products } from 'zephyr-examples-storefront/catalog';
import ProductDetail from './ProductDetail';

function App() {
  const cart = useCart();
  return (
    <section className="panel">
      <h2>{products[0].name}</h2>
      <ProductDetail ui={ui} product={products[0]} add={cart.add} />
      <p role="status">{cart.count} items in cart</p>
    </section>
  );
}
renderRemote('Product · Turborepo', <App />);
