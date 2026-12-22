import { useCart } from '@repo/ui/cart';
import { createRoot } from 'react-dom/client';
import '@repo/ui/store.css';
import Checkout from './Checkout';

function Preview() {
  const cart = useCart();
  return (
    <main className="standalone remote" data-ds="v1">
      <h1>Checkout · Turborepo</h1>
      <section className="panel">
        <Checkout {...cart} />
      </section>
    </main>
  );
}
const root = document.getElementById('root');
if (!root) throw new Error('Missing root element');
createRoot(root).render(<Preview />);
