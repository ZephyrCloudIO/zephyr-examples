import { products } from 'zephyr-examples-storefront/catalog';
import { renderRemote, ui } from '../../shared/standalone';
import { useCart } from 'zephyr-examples-storefront/react';
import Checkout from './Checkout';

function App() {
  const cart = useCart(products);
  return (
    <section className="panel">
      <Checkout ui={ui} {...cart} />
    </section>
  );
}
renderRemote('Checkout · Webpack', <App />);
