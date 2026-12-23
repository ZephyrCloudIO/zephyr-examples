import { remoteConfig } from '../shared/remoteConfig';

export default remoteConfig({
  title: 'Checkout',
  port: 7283,
  name: 'router_checkout',
  exposes: {
    './Checkout': './src/Checkout.tsx',
  },
});
