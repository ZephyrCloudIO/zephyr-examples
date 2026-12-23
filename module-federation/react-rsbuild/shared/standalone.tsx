import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './store.css';

export { fallback as ui } from './components';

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
