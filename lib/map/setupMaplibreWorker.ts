/**
 * MapLibre GL JS v6 ships the web worker as a separate ESM file
 * (`maplibre-gl-worker.mjs`) that imports sibling `maplibre-gl-shared.mjs`.
 *
 * Bundlers (Next/Turbopack) do not emit that worker next to the app chunk.
 * The browser then requests a missing URL, Next returns the HTML document,
 * and Chrome throws:
 *   Failed to load module script: ... MIME type of "text/html"
 *
 * Fix: serve the official worker + shared modules from /public/maplibre/
 * (no CDN, no API key) and point MapLibre at them before any Map is created.
 */

import { setWorkerUrl, getWorkerUrl } from 'maplibre-gl';

export const LOCAL_MAPLIBRE_WORKER_URL = '/maplibre/maplibre-gl-worker.mjs';

let configured = false;

export function ensureMaplibreWorker(): void {
  if (configured) return;
  if (typeof window === 'undefined') return;

  if (getWorkerUrl() !== LOCAL_MAPLIBRE_WORKER_URL) {
    setWorkerUrl(LOCAL_MAPLIBRE_WORKER_URL);
  }
  configured = true;
}
