import { createRoot } from 'react-dom/client';
import type { CSSProperties, ReactNode } from 'react';

export function renderRemote(title: string, content: ReactNode, style?: CSSProperties) {
  const root = document.getElementById('root');
  if (!root) throw new Error('Missing root element');
  createRoot(root).render(
    <main className="standalone remote" data-ds="v1" style={style}>
      <h1>{title}</h1>
      {content}
    </main>
  );
}
