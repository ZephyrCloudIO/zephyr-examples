import { Button, Card } from 'zephyr-examples-storefront/react';
import type { Kit } from './contracts';
export { Button, Card, Dialog, SearchIcon } from 'zephyr-examples-storefront/react';

export const fallback: Kit = { version: 'v1', name: 'Built-in v1.4', Button, Card };
