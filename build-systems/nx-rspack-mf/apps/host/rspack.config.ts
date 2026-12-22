import { composePlugins, withNx, withReact } from '@nx/rspack';
import { withModuleFederation } from '@nx/module-federation/rspack';
import { withZephyr } from 'zephyr-rspack-plugin';
import config from './module-federation.config';

export default composePlugins(
  withNx(),
  withReact({ svgr: false }),
  withModuleFederation(config, { dts: false, shareStrategy: 'loaded-first' }),
  withZephyr()
);
