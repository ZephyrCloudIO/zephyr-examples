import type { ReactNode } from 'react';
import { renderRemote as render } from 'zephyr-examples-storefront/react/standalone';
import { fallback as ui } from './components';
import './store.css';

export { ui };
export function renderRemote(title: string, content: ReactNode) {
  render(title, content, ui.tokens);
}
