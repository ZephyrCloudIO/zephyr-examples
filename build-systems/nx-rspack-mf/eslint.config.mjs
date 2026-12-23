import js from '@eslint/js';
import ts from 'typescript-eslint';
import boundaries from './eslint.boundaries.mjs';

export default [js.configs.recommended, ...ts.configs.recommended, ...boundaries];
