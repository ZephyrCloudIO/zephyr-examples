import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Card } from 'zephyr-examples-storefront/react';
import type { Kit } from './contracts';
import './store.css';

export const ui: Kit = { version: 'v1', name: 'Built-in v1.4', Button, Card };

export function render(content: ReactNode) {
  createRoot(document.getElementById('root')!).render(<StrictMode>{content}</StrictMode>);
}

export function renderRemote(title: string, content: ReactNode) {
  render(
    <main className="standalone remote" data-ds="v1">
      <h1>{title}</h1>
      {content}
    </main>
  );
}
