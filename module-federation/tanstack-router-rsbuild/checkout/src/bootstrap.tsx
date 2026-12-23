import { renderRemote, ui } from '../../shared/standalone';
import { useCart } from 'zephyr-examples-storefront/react';
import { products } from 'zephyr-examples-storefront/catalog';
import Checkout from './Checkout';

function Preview() {
  const cart = useCart(products, 'zephyr-store:router:cart');
  return (
    <section className="panel">
      <Checkout {...cart} ui={ui} />
      <ui.Button onClick={() => cart.add(products[0], 'M')}>Add Edge Hoodie</ui.Button>
    </section>
  );
}

renderRemote('Checkout · Rsbuild', <Preview />);
