import { withZephyr } from 'zephyr-rsbuild-plugin';
import { remote } from '../shared/rsbuild';

export default remote(withZephyr(), 'rsbuild_checkout', 'Checkout · Rsbuild');
