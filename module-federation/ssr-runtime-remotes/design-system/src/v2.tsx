import { Button } from 'zephyr-examples-storefront/react';
import { Card, fallback } from '../../shared/components';
import type { Kit } from '../../shared/contracts';

const aurora: Kit = {
  version: 'v2',
  tokens: {
    ...fallback.tokens,
    '--bg': '#0b0e14',
    '--deep': '#0b1120',
    '--surface': '#0f172a',
    '--raised': '#17213a',
    '--line': '#38bdf84d',
    '--hair': '#38bdf840',
    '--soft': '#a3b1c6',
    '--accent': '#38bdf8',
    '--accent-text': '#38bdf8',
    '--action': 'linear-gradient(120deg, #22d3ee, #818cf8)',
    '--on-action': '#071022',
    '--tint': '#38bdf81a',
    '--card-r': '4px',
    '--btn-r': '999px',
    '--field-r': '4px',
  },
  Button: ({ children, ...props }) => (
    <Button {...props}>
      {children}
      <span aria-hidden="true"> ↗</span>
    </Button>
  ),
  Card: props => (
    <div className="aurora-card">
      <Card {...props} />
    </div>
  ),
};
export default aurora;
