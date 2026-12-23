import { Button, Card } from './components.js';
import type { Kit } from './contracts.js';

export const emerald: Kit = { version: 'v1', Button, Card };
export const aurora: Kit = {
  version: 'v2',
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
