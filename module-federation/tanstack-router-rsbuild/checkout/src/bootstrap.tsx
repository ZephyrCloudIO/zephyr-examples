import { createRoot } from 'react-dom/client';
import { useCart } from '../../shared/cart';
import { products } from '../../shared/products';
import '../../shared/store.css';
import Checkout from './Checkout';

function Preview() {
  const cart = useCart();
  return (
    <main className="checkout">
      <h2>Checkout · Rsbuild</h2>
      <Checkout {...cart} />
      <button className="btn" onClick={() => cart.add(products[0], 'M')}>
        Add Edge Hoodie
      </button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Preview />);
