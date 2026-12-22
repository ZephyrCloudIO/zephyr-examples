// Both the inspector and the Vite plugin read these development entries.
function entry(name: string, port: number, type: 'module' | 'var' = 'var') {
  return { name, entry: `http://localhost:${port}/remoteEntry.js`, type };
}

export const remotes = {
  vite_remote: entry('vite_remote', 5174, 'module'),
  vite_webpack: entry('vite_webpack', 8080),
  vite_rspack: entry('vite_rspack', 8081),
  vite_product: entry('vite_product', 8082),
  vite_design: entry('vite_design', 8083),
};

export const mfConfig = {
  name: 'vite-host',
  shareStrategy: 'loaded-first' as const,
  filename: 'remoteEntry.js',
  dts: false,
  remotes,
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
};
