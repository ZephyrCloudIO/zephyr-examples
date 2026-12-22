import { createRoot } from 'react-dom/client';
import { Store } from '../../shared/Store';
import '../../shared/store.css';
import ProductCard, { build } from './ProductCard';

createRoot(document.getElementById('root')!).render(
  <Store Card={ProductCard} status={`Remote · ${build}`}>
    <div>
      <h2>Product card remote · {build}</h2>
      <p>This standalone page uses the same card that the host loads from Zephyr.</p>
    </div>
  </Store>,
);
