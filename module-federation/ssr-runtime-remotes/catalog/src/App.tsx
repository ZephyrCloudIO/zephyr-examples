import { useState } from 'react';
import { products } from 'zephyr-examples-storefront/server-catalog';
import { renderRemote, ui } from '../../shared/standalone';
import Catalog from './Catalog';

function App() {
  const [category, setCategory] = useState('');
  return (
    <Catalog
      products={products}
      ui={ui}
      category={category}
      setCategory={setCategory}
      open={product => window.location.assign(product.image.src)}
    />
  );
}
renderRemote('Catalog · Rsbuild', <App />);
