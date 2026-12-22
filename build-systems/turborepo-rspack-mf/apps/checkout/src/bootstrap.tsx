import { useCart } from '@repo/ui/cart';
import { renderRemote, ui } from '@repo/ui/standalone';
import Checkout from './Checkout';

function App() {
  const cart = useCart();
  return (
    <section className="panel">
      <Checkout ui={ui} {...cart} />
    </section>
  );
}
renderRemote('Checkout · Turborepo', <App />);
