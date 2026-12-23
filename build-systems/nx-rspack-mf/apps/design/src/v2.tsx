import { Button, Card, type Kit } from 'zephyr-examples-storefront/react';
import './v2.css';

const aurora: Kit = {
  version: 'v2',
  Button: ({ children, ...props }) => (
    <Button {...props}>
      {children}
      <span aria-hidden="true"> ↗</span>
    </Button>
  ),
  Card: (props) => (
    <div className="aurora-card">
      <Card {...props} />
    </div>
  ),
};
export default aurora;
