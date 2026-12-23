import { renderRemote, ui } from '@repo/ui/standalone';
import { useState } from 'react';
import { products } from 'zephyr-examples-storefront/catalog';
import { Dialog, type Product } from 'zephyr-examples-storefront/react';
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
renderRemote('Catalog · Turborepo', <App />);
