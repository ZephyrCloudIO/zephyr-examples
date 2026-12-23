import { remoteConfig } from '../shared/remoteConfig';

export default remoteConfig({
  title: 'Product',
  port: 7282,
  name: 'router_product',
  exposes: {
    './ProductDetail': './src/ProductDetail.tsx',
    './Recommendations': './src/Recommendations.tsx',
  },
});
