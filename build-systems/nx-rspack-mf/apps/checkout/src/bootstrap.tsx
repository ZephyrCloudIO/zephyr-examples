import { renderRemote, ui } from '@store/ui/standalone';
import { useCart } from '@store/ui/cart';
import Checkout from './Checkout';

function App() {
  const cart = useCart();
  return (
    <section className="panel">
      <Checkout ui={ui} {...cart} />
    </section>
  );
}
renderRemote('Checkout · Nx', <App />);
