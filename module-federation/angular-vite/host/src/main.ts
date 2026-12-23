import { registerRemotes } from '@module-federation/runtime';
import { entries } from './entries';

// Register all names before the first lazy import so Zephyr can resolve the whole set.
registerRemotes(entries(import.meta.env.DEV));
void import('./bootstrap');
