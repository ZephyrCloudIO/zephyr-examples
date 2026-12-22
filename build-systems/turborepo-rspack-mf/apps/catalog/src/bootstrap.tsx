import { Dialog } from '@repo/ui/components';
import type { Product } from '@repo/ui/contracts';
import { products } from '@repo/ui/products';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@repo/ui/store.css';
import Catalog from './Catalog';
import ProductDetail from './ProductDetail';

function Preview() {
  const [category, setCategory] = useState('');
  const [selected, select] = useState<Product>();
  const [message, setMessage] = useState('');
  return (
    <main className="standalone remote" data-ds="v1">
      <h1>Catalog · Turborepo</h1>
      <p role="status">{message}</p>
      <Catalog products={products} category={category} setCategory={setCategory} open={select} />
      {selected && (
        <Dialog title={selected.name} close={() => select(undefined)}>
          <ProductDetail
            product={selected}
            add={(product, option) => {
              setMessage(`Preview · ${product.name} · ${option}. Open the host to check out.`);
              select(undefined);
            }}
          />
        </Dialog>
      )}
    </main>
  );
}
const root = document.getElementById('root');
if (!root) throw new Error('Missing root element');
createRoot(root).render(<Preview />);
