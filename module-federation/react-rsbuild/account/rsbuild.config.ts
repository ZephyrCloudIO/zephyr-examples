import { withZephyr } from 'zephyr-rsbuild-plugin';
import { remote } from '../shared/rsbuild';

export default remote(withZephyr(), 'rsbuild_account', 'Account · Rsbuild');
