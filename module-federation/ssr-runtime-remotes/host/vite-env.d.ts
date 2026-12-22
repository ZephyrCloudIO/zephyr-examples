/// <reference types="vite/client" />

// The Zephyr build hook creates this record after the client deploys.
declare module '*zephyr-deployment.json' {
  const deployment: {
    url: string;
    builds: Record<
      import('../shared/remotes').RemoteName | 'candidate',
      {
        url: string;
        applicationUid: string;
      }
    >;
  };
  export default deployment;
}
