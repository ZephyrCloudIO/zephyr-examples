import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { v1 as ui } from './components';
import './store.css';

export { ui };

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
