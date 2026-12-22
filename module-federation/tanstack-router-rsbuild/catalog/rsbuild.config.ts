import { remoteConfig } from '../shared/remoteConfig';

export default remoteConfig({
  title: 'Catalog',
  port: 7281,
  name: 'router_catalog',
  exposes: {
    './Hero': './src/Hero.tsx',
    './Catalog': './src/Catalog.tsx',
    './Campaign': './src/Campaign.tsx',
  },
  shareRouter: true,
});
