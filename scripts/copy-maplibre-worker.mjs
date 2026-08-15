/**
 * Keeps MapLibre v6 worker + shared ESM siblings in public/maplibre/
 * so the browser can load them as real JavaScript (not HTML SPA fallback).
 */
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'node_modules', 'maplibre-gl', 'dist');
const outDir = join(root, 'public', 'maplibre');

const files = ['maplibre-gl-worker.mjs', 'maplibre-gl-shared.mjs'];

if (!existsSync(join(dist, 'maplibre-gl-worker.mjs'))) {
  console.warn('[copy-maplibre-worker] maplibre-gl not installed; skip');
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
for (const file of files) {
  copyFileSync(join(dist, file), join(outDir, file));
}
console.log('[copy-maplibre-worker] synced', files.join(', '));
