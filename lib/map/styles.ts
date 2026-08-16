import type { StyleSpecification } from 'maplibre-gl';

/**
 * Local-only MapLibre style.
 * Land geometry is served from /geo/countries.geojson (Natural Earth, bundled
 * under public/geo). No MapTiler / Mapbox / Google / tile API keys.
 */

/** Local Natural Earth admin-0 countries — must exist in public/geo/. */
export const LOCAL_COUNTRIES_URL = '/geo/countries.geojson';

/** GeoJSON source id for Natural Earth land — must match every land layer `source`. */
export const LAND_SOURCE_ID = 'orbit-land';

export const LAND_LAYER_IDS = {
  fill: 'land-fill',
  outline: 'land-outline',
  outlineInner: 'land-outline-inner',
} as const;

/**
 * When true, land fill/border use deliberately loud colors so missing geometry
 * is obvious during render debugging. Leave false for shipping ORBIT styling.
 */
export const DEBUG_LAND_HIGH_CONTRAST = false;

export function buildOrbitMapStyle(theme: 'dark' | 'light'): StyleSpecification {
  const dark = theme === 'dark';
  const debug = DEBUG_LAND_HIGH_CONTRAST;

  const ocean = dark ? '#0a1628' : '#c9dceb';
  const landFill = debug
    ? '#ff4d00'
    : dark
      ? '#2a405c'
      : '#e2d6c2';
  const landOutline = debug
    ? '#ffffff'
    : dark
      ? '#9eb4cc'
      : '#5c5346';
  const landOutlineInner = debug
    ? '#ffe566'
    : dark
      ? '#c5d4e6'
      : '#3f3a32';

  return {
    version: 8,
    name: dark ? 'ORBIT Dark Ops' : 'ORBIT Light Analytical',
    // No external glyphs/tiles. Port/facility labels are drawn without symbol fonts
    // (see OrbitMap label strategy) so geography never depends on a remote CDN.
    sources: {
      [LAND_SOURCE_ID]: {
        type: 'geojson',
        // Absolute-path URL — worker fetches directly (avoids cloning 3MB FC).
        data: LOCAL_COUNTRIES_URL,
      },
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': ocean,
        },
      },
      {
        id: LAND_LAYER_IDS.fill,
        type: 'fill',
        source: LAND_SOURCE_ID,
        layout: { visibility: 'visible' },
        paint: {
          'fill-color': landFill,
          'fill-opacity': 1,
          'fill-antialias': true,
        },
      },
      {
        id: LAND_LAYER_IDS.outline,
        type: 'line',
        source: LAND_SOURCE_ID,
        layout: {
          visibility: 'visible',
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': landOutline,
          'line-width': debug
            ? 2.5
            : [
                'interpolate',
                ['linear'],
                ['zoom'],
                1,
                0.7,
                3,
                1.1,
                5,
                1.6,
                8,
                2.2,
              ],
          'line-opacity': 1,
        },
      },
      {
        id: LAND_LAYER_IDS.outlineInner,
        type: 'line',
        source: LAND_SOURCE_ID,
        layout: { visibility: 'visible' },
        paint: {
          'line-color': landOutlineInner,
          'line-width': debug
            ? 1.25
            : [
                'interpolate',
                ['linear'],
                ['zoom'],
                3,
                0,
                5,
                0.45,
                7,
                0.85,
              ],
          'line-opacity': debug ? 0.9 : dark ? 0.45 : 0.4,
        },
      },
    ],
  };
}

export const ORBIT_MAP_LAYER_IDS = {
  routesGlow: 'orbit-routes-glow',
  routes: 'orbit-routes',
  routeLabels: 'orbit-route-labels',
  particles: 'orbit-particles',
  ports: 'orbit-ports',
  suppliers: 'orbit-suppliers',
  facilities: 'orbit-facilities',
  storage: 'orbit-storage',
  demand: 'orbit-demand',
  hormuzRing: 'orbit-hormuz-ring',
  hormuzCore: 'orbit-hormuz-core',
  labels: 'orbit-labels',
  // Presentation routes (visualization only)
  presRoutes: 'orbit-pres-routes',
  presRouteLabels: 'orbit-pres-route-labels',
  presRouteGlow: 'orbit-pres-routes-glow',
  // Chokepoints
  chokepoints: 'orbit-chokepoints',
  chokepointLabels: 'orbit-chokepoint-labels',
} as const;
