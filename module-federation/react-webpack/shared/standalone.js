import { createRoot } from 'react-dom/client';
import { Button, Card } from 'zephyr-examples-storefront/react';
import './store.css';

export const ui = { version: 'v1', Button, Card };
export function renderRemote(title, content) {
  createRoot(document.getElementById('root')).render(
    <main className="standalone remote" data-ds="v1">
      <h1>{title}</h1>
      {content}
    </main>,
  );
}
