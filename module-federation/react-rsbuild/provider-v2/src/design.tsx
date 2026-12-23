import { Button, Card } from 'zephyr-examples-storefront/react';
import './theme.css';
import type { Kit } from '../../shared/contracts';

const aurora: Kit = {
  version: 'v2',
  name: 'Aurora Precision v2.0',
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
