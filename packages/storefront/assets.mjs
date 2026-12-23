import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Keep the original photographs in the standalone multi-bundler example.
const shared = fileURLToPath(new URL('../../module-federation/react-vite-rspack-webpack/shared/', import.meta.url));
cpSync(shared + 'images', 'dist/public/images', { recursive: true });
cpSync(shared + 'zephyr.svg', 'dist/public/zephyr.svg');
cpSync('src/styles.css', 'dist/styles.css');
cpSync('src/aurora.css', 'dist/aurora.css');
