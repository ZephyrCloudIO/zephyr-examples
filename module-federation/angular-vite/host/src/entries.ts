const ports = {
  angular_vite_catalog: 7371,
  angular_vite_product: 7372,
  angular_vite_checkout: 7373,
  angular_vite_account: 7374,
  angular_vite_design: 7375,
};

export function entries(dev: boolean) {
  return Object.entries(ports).map(([name, port]) => ({
    name,
    type: 'module' as const,
    entry: dev ? `http://localhost:${port}/remoteEntry.js` : `/${name}/remoteEntry.js`,
  }));
}
