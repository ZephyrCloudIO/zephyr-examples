import js from '@eslint/js';
import nx from '@nx/eslint-plugin';
import ts from 'typescript-eslint';
import host from './apps/host/package.json' with { type: 'json' };

// Only the host resolves these module IDs through federation at runtime.
const remotes = Object.keys(host['zephyr:dependencies']).map((name) => `${name}/*`);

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
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['apps/*/**/*.{ts,tsx}', 'shared/**/*.{ts,tsx}', 'tools/**/*.{ts,tsx}'],
    plugins: { '@nx': nx },
    rules: boundaries(),
  },
  { files: ['apps/host/src/**/*.{ts,tsx}'], rules: boundaries(remotes) },
];
