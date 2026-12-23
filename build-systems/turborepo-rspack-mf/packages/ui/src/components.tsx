import { Button, Card } from 'zephyr-examples-storefront/react';
import type { Kit } from './contracts';
import { emerald } from './tokens';

export { Button, Card, Dialog, SearchIcon } from 'zephyr-examples-storefront/react';

export const v1: Kit = { version: 'v1', tokens: emerald, Button, Card };
