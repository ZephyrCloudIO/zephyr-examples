import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Card } from './components';
import type { Kit } from './contracts';
import { emerald } from './tokens';
import './store.css';

export const ui: Kit = { version: 'v1', tokens: emerald, Button, Card };
export function renderRemote(title: string, content: ReactNode) {
  const root = document.getElementById('root');
  if (!root) throw new Error('Missing root element');
  createRoot(root).render(
    <main className="standalone remote" data-ds="v1" style={ui.tokens}>
      <h1>{title}</h1>
      {content}
    </main>,
  );
}
