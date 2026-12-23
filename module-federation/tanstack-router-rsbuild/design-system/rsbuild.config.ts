import { remoteConfig } from '../shared/remoteConfig';

export default remoteConfig({
  title: 'Design system',
  port: 7285,
  name: 'router_design',
  exposes: {
    './v1': './src/v1.tsx',
    './v2': './src/v2.tsx',
  },
});
