import { createRoot } from 'react-dom/client';
import type { ReactNode } from 'react';
import { fallback as ui } from './components';
import './store.css';

export { ui };
export function renderRemote(title: string, content: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <main className="standalone remote" data-ds="v1" style={ui.tokens}>
      <h1>{title}</h1>
      {content}
    </main>
  );
}
