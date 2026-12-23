import { products } from 'zephyr-examples-storefront/catalog';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { useCart } from 'zephyr-examples-storefront/react';
import { CartContext, type createStoreRouter } from './router';
import './store.css';

export function mount(router: ReturnType<typeof createStoreRouter>) {
  function Store() {
    const cart = useCart(products, 'zephyr-store:router:cart');
    return (
      <CartContext value={cart}>
        <RouterProvider router={router} />
      </CartContext>
    );
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Store />
    </StrictMode>
  );
}
