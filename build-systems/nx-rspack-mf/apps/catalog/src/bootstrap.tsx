import { Dialog } from '@store/ui/components';
import type { Product } from '@store/ui/contracts';
import { useState } from 'react';
import { products } from 'zephyr-examples-storefront/catalog';
import { renderRemote, ui } from '@store/ui/standalone';
import Catalog from './Catalog';

function App() {
  const [category, setCategory] = useState('');
  const [selected, select] = useState<Product>();
  return (
    <>
      <Catalog
        products={products}
        ui={ui}
        category={category}
        setCategory={setCategory}
        open={select}
      />
      {selected && (
        <Dialog title={selected.name} close={() => select(undefined)}>
          <img src={selected.image.src} alt={selected.image.alt} />
          <p>{selected.description}</p>
          <p>Open the host to choose an option and add this product to your cart.</p>
        </Dialog>
      )}
    </>
  );
}
renderRemote('Catalog · Nx', <App />);
