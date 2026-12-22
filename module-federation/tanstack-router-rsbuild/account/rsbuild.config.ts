import { remoteConfig } from '../shared/remoteConfig';

export default remoteConfig({
  title: 'Account',
  port: 7284,
  name: 'router_account',
  exposes: {
    './Account': './src/Account.tsx',
  },
});
