import './v2.css';
import { Button, Card } from 'zephyr-examples-storefront/react';

const aurora = {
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
export default aurora;
