import { createRoot } from 'react-dom/client';
import type { ReactNode } from 'react';
import { Button, Card } from './components';
import type { Kit } from './contracts';
import './store.css';

export const ui: Kit = { version: 'v1', name: 'Built-in v1.4', Button, Card };
export function renderRemote(title: string, content: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <main className="standalone remote" data-ds="v1">
      <h1>{title}</h1>
      {content}
    </main>
  );
}
