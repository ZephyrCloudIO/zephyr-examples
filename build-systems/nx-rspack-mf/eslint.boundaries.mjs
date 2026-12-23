import { createProjectGraphAsync } from '@nx/devkit';
import nx from '@nx/eslint-plugin';
import ts from 'typescript-eslint';
import { remotes as deployments } from './apps/host/zephyr.config.ts';

// The ESLint rule skips a fresh checkout if Nx has no cached project graph.
await createProjectGraphAsync();

// Only the host resolves these module IDs through federation at runtime.
const remotes = Object.keys(deployments).map((name) => `${name}/*`);

function boundaries(allow = []) {
  return {
    '@nx/enforce-module-boundaries': [
      'error',
      {
        allow,
        banTransitiveDependencies: true,
        enforceBuildableLibDependency: true,
        depConstraints: [
          { sourceTag: 'host', onlyDependOnLibsWithTags: ['shared'] },
          { sourceTag: 'remote', onlyDependOnLibsWithTags: ['shared'] },
          { sourceTag: 'shared', notDependOnLibsWithTags: ['host', 'remote'] },
        ],
      },
    ],
  };
}

export default [
  { ignores: ['**/dist/**'] },
  ts.configs.base,
  {
    files: ['apps/*/**/*.{ts,tsx}', 'shared/**/*.{ts,tsx}', 'tools/**/*.{ts,tsx}'],
    plugins: { '@nx': nx },
    rules: boundaries(),
  },
  { files: ['apps/host/src/**/*.{ts,tsx}'], rules: boundaries(remotes) },
];
