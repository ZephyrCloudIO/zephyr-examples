import { renderRemote, ui } from '../../shared/standalone';
import { useCart } from '../../shared/cart';
import Checkout from './Checkout';

function App() {
  const cart = useCart();
  return (
    <section className="panel">
      <Checkout ui={ui} {...cart} />
    </section>
  );
}
renderRemote('Checkout · Webpack', <App />);
