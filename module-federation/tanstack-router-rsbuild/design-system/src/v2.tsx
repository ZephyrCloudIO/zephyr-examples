import './aurora.css';
import { Button, Card } from '../../shared/components';
import type { Kit } from '../../shared/contracts';

const aurora: Kit = {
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
