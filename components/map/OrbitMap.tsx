'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  forwardRef,
} from 'react';
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
  getWorkerUrl,
  type MapMouseEvent,
  type GeoJSONSource,
  type ExpressionSpecification,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

import type { Network, SolvedState } from '@/types/orbit';
import { useTheme } from '@/components/theme/ThemeProvider';
import { HORMUZ } from '@/data/presentationCoords';
import {
  buildNetworkGeoJSON,
  buildParticleCollection,
} from '@/lib/map/buildLayers';
import {
  buildOrbitMapStyle,
  LAND_LAYER_IDS,
  LAND_SOURCE_ID,
  LOCAL_COUNTRIES_URL,
  ORBIT_MAP_LAYER_IDS as L,
} from '@/lib/map/styles';
import {
  ensureMaplibreWorker,
  LOCAL_MAPLIBRE_WORKER_URL,
} from '@/lib/map/setupMaplibreWorker';

// Configure worker URL before any Map instance is created (MapLibre v6 + bundler).
// Call in this module too so Turbopack cannot split a second maplibre copy.
ensureMaplibreWorker();
if (typeof window !== 'undefined' && getWorkerUrl() !== LOCAL_MAPLIBRE_WORKER_URL) {
  setWorkerUrl(LOCAL_MAPLIBRE_WORKER_URL);
}

type CountriesFC = GeoJSON.FeatureCollection<
  GeoJSON.Polygon | GeoJSON.MultiPolygon
>;

let countriesCache: CountriesFC | null = null;
let countriesPromise: Promise<CountriesFC> | null = null;

function assertValidCountries(data: unknown): CountriesFC {
  const fc = data as CountriesFC;
  if (!fc || fc.type !== 'FeatureCollection' || !Array.isArray(fc.features)) {
    throw new Error('countries.geojson is not a FeatureCollection');
  }
  if (fc.features.length === 0) {
    throw new Error('countries.geojson has zero features');
  }
  const hasPoly = fc.features.some(
    (f) =>
      f.geometry?.type === 'Polygon' || f.geometry?.type === 'MultiPolygon',
  );
  if (!hasPoly) {
    throw new Error('countries.geojson has no Polygon/MultiPolygon geometries');
  }
  return fc;
}

async function loadCountriesGeoJSON(): Promise<CountriesFC> {
  if (countriesCache) return countriesCache;
  if (!countriesPromise) {
    countriesPromise = fetch(LOCAL_COUNTRIES_URL)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch ${LOCAL_COUNTRIES_URL}: ${res.status}`);
        }
        return assertValidCountries(await res.json());
      })
      .then((fc) => {
        countriesCache = fc;
        return fc;
      })
      .catch((err) => {
        countriesPromise = null;
        throw err;
      });
  }
  return countriesPromise;
}

async function hydrateLandSource(
  map: MapLibreMap,
  theme: 'dark' | 'light' = 'dark',
): Promise<number> {
  // Validate payload on the main thread (acceptance checks), but feed the
  // MapLibre source via URL so the worker fetches it — structured-clone of a
  // ~3MB FeatureCollection into the worker often yields empty tiles.
  const data = await loadCountriesGeoJSON();
  const p = overlayPalette(theme);

  if (!map.getSource(LAND_SOURCE_ID)) {
    map.addSource(LAND_SOURCE_ID, {
      type: 'geojson',
      data: LOCAL_COUNTRIES_URL,
    });
  } else {
    (map.getSource(LAND_SOURCE_ID) as GeoJSONSource).setData(LOCAL_COUNTRIES_URL);
  }

  if (!map.getLayer(LAND_LAYER_IDS.fill)) {
    map.addLayer({
      id: LAND_LAYER_IDS.fill,
      type: 'fill',
      source: LAND_SOURCE_ID,
      layout: { visibility: 'visible' },
      paint: {
        'fill-color': p.land,
        'fill-opacity': 1,
        'fill-antialias': true,
      },
    });
  }
  if (!map.getLayer(LAND_LAYER_IDS.outline)) {
    map.addLayer({
      id: LAND_LAYER_IDS.outline,
      type: 'line',
      source: LAND_SOURCE_ID,
      layout: {
        visibility: 'visible',
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': p.landOutline,
        'line-width': 1.2,
        'line-opacity': 1,
      },
    });
  }

  map.setLayoutProperty(LAND_LAYER_IDS.fill, 'visibility', 'visible');
  map.setLayoutProperty(LAND_LAYER_IDS.outline, 'visibility', 'visible');
  if (map.getLayer(LAND_LAYER_IDS.outlineInner)) {
    map.setLayoutProperty(LAND_LAYER_IDS.outlineInner, 'visibility', 'visible');
  }

  // Wait until the worker has indexed the remote GeoJSON.
  await new Promise<void>((resolve) => {
    if (map.isSourceLoaded(LAND_SOURCE_ID)) {
      resolve();
      return;
    }
    const onSource = (e: { sourceId?: string; isSourceLoaded?: boolean }) => {
      if (e.sourceId === LAND_SOURCE_ID && e.isSourceLoaded) {
        map.off('sourcedata', onSource);
        resolve();
      }
    };
    map.on('sourcedata', onSource);
    window.setTimeout(() => {
      map.off('sourcedata', onSource);
      resolve();
    }, 6000);
  });

  return data.features.length;
}

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerReducedMotion() {
  return false;
}

export type MapSelection =
  | { kind: 'route'; id: string; props: Record<string, unknown> }
  | { kind: 'port'; id: string; props: Record<string, unknown> }
  | { kind: 'supplier'; id: string; props: Record<string, unknown> }
  | { kind: 'facility'; id: string; props: Record<string, unknown> }
  | { kind: 'storage'; id: string; props: Record<string, unknown> }
  | { kind: 'hormuz'; id: string; props: Record<string, unknown> }
  | { kind: 'chokepoint'; id: string; props: Record<string, unknown> }
  | null;

export interface OrbitMapCamera {
  center: [number, number];
  zoom: number;
  pitch?: number;
  bearing?: number;
}

export type EntityFilter = 'all' | 'suppliers' | 'routes' | 'ports' | 'storage' | 'facilities' | 'demand' | 'chokepoints';

export interface OrbitMapProps {
  network: Network;
  solved: SolvedState;
  className?: string;
  camera?: OrbitMapCamera;
  cameraKey?: string | number;
  interactive?: boolean;
  showParticles?: boolean;
  highlightRouteIds?: string[];
  highlightFacilityIds?: string[];
  filterStates?: Array<'active' | 'disrupted' | 'replacement' | 'blocked'>;
  entityFilterStates?: EntityFilter | Array<EntityFilter>;
  onSelect?: (selection: MapSelection) => void;
  selection?: MapSelection;
  children?: ReactNode;
  showAttribution?: boolean;
  onToggleInfoBar?: () => void;
  infoBarVisible?: boolean;
  controlsDisabled?: boolean;
}

const DEFAULT_CAMERA: OrbitMapCamera = {
  center: [56.25, 22],
  zoom: 3.4,
  pitch: 0,
  bearing: 0,
};

/** HTML labels — no remote glyph CDN required. */
const GEO_LABELS: { name: string; lng: number; lat: number }[] = [
  { name: 'INDIA', lng: 78.9, lat: 21.5 },
  { name: 'IRAN', lng: 53.5, lat: 32.5 },
  { name: 'IRAQ', lng: 43.5, lat: 33.2 },
  { name: 'SAUDI ARABIA', lng: 44.5, lat: 24.0 },
  { name: 'OMAN', lng: 56.5, lat: 21.0 },
  { name: 'PAKISTAN', lng: 68.5, lat: 28.5 },
  { name: 'UAE', lng: 54.4, lat: 24.0 },
  { name: 'YEMEN', lng: 47.5, lat: 15.5 },
  { name: 'PERSIAN GULF', lng: 51.5, lat: 27.0 },
  { name: 'ARABIAN SEA', lng: 62.0, lat: 16.5 },
  { name: 'RED SEA', lng: 37.5, lat: 21.0 },
  { name: 'HORMUZ', lng: 56.25, lat: 26.55 },
];

function overlayPalette(theme: 'dark' | 'light') {
  const dark = theme === 'dark';
  return {
    amber: dark ? '#e5a138' : '#c4841d',
    red: dark ? '#e05252' : '#c43c3c',
    green: dark ? '#4eaa7a' : '#2f8a5b',
    ink: dark ? '#f0ece1' : '#1a1d24',
    stroke: dark ? '#1c2a3d' : '#5c5346',
    panel: dark ? '#0e121b' : '#faf7f0',
    faint: dark ? '#636c7e' : '#8a91a0',
    dim: dark ? '#9aa2b1' : '#5c6474',
    land: dark ? '#2a405c' : '#e2d6c2',
    landOutline: dark ? '#9eb4cc' : '#5c5346',
  };
}

function ensureOverlayLayers(map: MapLibreMap, theme: 'dark' | 'light') {
  const p = overlayPalette(theme);
  const addSrc = (id: string) => {
    if (!map.getSource(id)) {
      map.addSource(id, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }
  };

  addSrc('orbit-routes');
  addSrc('orbit-route-labels');
  addSrc('orbit-particles');
  addSrc('orbit-ports');
  addSrc('orbit-suppliers');
  addSrc('orbit-facilities');
  addSrc('orbit-storage');
  addSrc('orbit-demand');
  addSrc('orbit-hormuz');

  // GeoJSON props are often strings after worker round-trip — coerce width.
  const lineWidthExpr: ExpressionSpecification = [
    'coalesce',
    ['to-number', ['get', 'lineWidth']],
    3.2,
  ];

  const lineColorExpr: ExpressionSpecification = [
    'coalesce',
    ['get', 'color'],
    [
      'match',
      ['get', 'state'],
      'disrupted',
      theme === 'dark' ? '#ff5c5c' : '#b91c1c',
      'replacement',
      theme === 'dark' ? '#f0b429' : '#9a6700',
      'blocked',
      theme === 'dark' ? '#8b93a7' : '#5c6578',
      theme === 'dark' ? '#3dd68c' : '#1a7a4c',
    ],
  ];

  if (!map.getLayer(L.routesGlow)) {
    map.addLayer({
      id: L.routesGlow,
      type: 'line',
      source: 'orbit-routes',
      layout: {
        visibility: 'visible',
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': lineColorExpr,
        'line-width': ['*', lineWidthExpr, 2.2],
        'line-opacity': theme === 'dark' ? 0.35 : 0.28,
        'line-blur': 2.5,
      },
    });
  }
  if (!map.getLayer(L.routes)) {
    map.addLayer({
      id: L.routes,
      type: 'line',
      source: 'orbit-routes',
      layout: {
        visibility: 'visible',
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': lineColorExpr,
        'line-width': lineWidthExpr,
        'line-opacity': 1,
      },
    });
  } else {
    // Theme swap / re-ensure: refresh paint in case layers survived a partial update
    map.setPaintProperty(L.routes, 'line-color', lineColorExpr);
    map.setPaintProperty(L.routes, 'line-width', lineWidthExpr);
    map.setPaintProperty(L.routes, 'line-opacity', 1);
    map.setLayoutProperty(L.routes, 'visibility', 'visible');
    if (map.getLayer(L.routesGlow)) {
      map.setPaintProperty(L.routesGlow, 'line-color', lineColorExpr);
      map.setPaintProperty(L.routesGlow, 'line-width', ['*', lineWidthExpr, 2.2]);
      map.setPaintProperty(
        L.routesGlow,
        'line-opacity',
        theme === 'dark' ? 0.35 : 0.28,
      );
      map.setLayoutProperty(L.routesGlow, 'visibility', 'visible');
    }
  }

  // Route labels — symbol layer at midpoints
  if (!map.getLayer(L.routeLabels)) {
    map.addLayer({
      id: L.routeLabels,
      type: 'symbol',
      source: 'orbit-route-labels',
      layout: {
        visibility: 'visible',
        'text-field': ['concat', ['get', 'corridor'], '\n', ['get', 'transitDays'], 'd · ', ['get', 'volumeKbd'], ' kbd'],
        'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
        'text-size': 9,
        'text-max-width': 12,
        'text-line-height': 1.1,
        'text-letter-spacing': 0.05,
        'text-anchor': 'center',
        'text-justify': 'center',
        'text-offset': [0, -1.5],
        'text-optional': true,
      },
      paint: {
        'text-color': p.ink,
        'text-halo-color': theme === 'dark' ? '#0a1628' : '#f4f0e6',
        'text-halo-width': 1.5,
        'text-halo-blur': 1,
      },
    });
  }

  if (!map.getLayer(L.particles)) {
    map.addLayer({
      id: L.particles,
      type: 'circle',
      source: 'orbit-particles',
      layout: { visibility: 'visible' },
      paint: {
        'circle-radius': 2.8,
        'circle-color': ['coalesce', ['get', 'color'], p.amber],
        'circle-opacity': 0.95,
        'circle-stroke-width': 1,
        'circle-stroke-color': theme === 'dark' ? '#0a1628' : '#f4f0e6',
      },
    });
  }

  // Presentation routes (visualization corridors — not solver data)
  if (!map.getLayer(L.presRoutes)) {
    addSrc('orbit-pres-routes');
    map.addLayer({
      id: L.presRoutes,
      type: 'line',
      source: 'orbit-pres-routes',
      layout: {
        visibility: 'visible',
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['get', 'lineWidth'],
        'line-opacity': ['get', 'opacity'],
      },
    });
  }

  // Presentation route glow
  if (!map.getLayer(L.presRouteGlow)) {
    addSrc('orbit-pres-routes');
    map.addLayer({
      id: L.presRouteGlow,
      type: 'line',
      source: 'orbit-pres-routes',
      layout: {
        visibility: 'visible',
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['*', ['get', 'lineWidth'], 2.2],
        'line-opacity': theme === 'dark' ? 0.25 : 0.2,
        'line-blur': 2.5,
      },
    });
  }

  // Presentation route labels
  if (!map.getLayer(L.presRouteLabels)) {
    addSrc('orbit-pres-route-labels');
    map.addLayer({
      id: L.presRouteLabels,
      type: 'symbol',
      source: 'orbit-pres-route-labels',
      layout: {
        visibility: 'visible',
        'text-field': ['get', 'displayName'],
        'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
        'text-size': 9,
        'text-max-width': 12,
        'text-line-height': 1.1,
        'text-letter-spacing': 0.05,
        'text-anchor': 'center',
        'text-justify': 'center',
        'text-offset': [0, -1.5],
        'text-optional': true,
      },
      paint: {
        'text-color': p.ink,
        'text-halo-color': theme === 'dark' ? '#0a1628' : '#f4f0e6',
        'text-halo-width': 1.5,
        'text-halo-blur': 1,
      },
    });
  }

  // Chokepoints
  if (!map.getLayer(L.chokepoints)) {
    addSrc('orbit-chokepoints');
    map.addLayer({
      id: L.chokepoints,
      type: 'circle',
      source: 'orbit-chokepoints',
      layout: { visibility: 'visible' },
      paint: {
        'circle-radius': [
          'case',
          ['get', 'isScenarioTrigger'],
          14,
          10,
        ],
        'circle-color': [
          'case',
          ['get', 'isScenarioTrigger'],
          p.red,
          p.amber,
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': p.ink,
        'circle-opacity': 0.9,
      },
    });
  }

  // Chokepoint labels
  if (!map.getLayer(L.chokepointLabels)) {
    addSrc('orbit-chokepoints');
    map.addLayer({
      id: L.chokepointLabels,
      type: 'symbol',
      source: 'orbit-chokepoints',
      layout: {
        visibility: 'visible',
        'text-field': ['get', 'name'],
        'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
        'text-size': 10,
        'text-max-width': 14,
        'text-anchor': 'center',
        'text-offset': [0, 1.8],
        'text-optional': true,
      },
      paint: {
        'text-color': p.ink,
        'text-halo-color': theme === 'dark' ? '#0a1628' : '#f4f0e6',
        'text-halo-width': 1.5,
        'text-halo-blur': 1,
      },
    });
  }

  if (!map.getLayer(L.suppliers)) {
    map.addLayer({
      id: L.suppliers,
      type: 'circle',
      source: 'orbit-suppliers',
      paint: {
        'circle-radius': 5,
        'circle-color': p.dim,
        'circle-stroke-width': 1.5,
        'circle-stroke-color': p.amber,
      },
    });
  }
  if (!map.getLayer(L.ports)) {
    map.addLayer({
      id: L.ports,
      type: 'circle',
      source: 'orbit-ports',
      paint: {
        'circle-radius': 5,
        'circle-color': p.ink,
        'circle-stroke-width': 1.5,
        'circle-stroke-color': p.stroke,
      },
    });
  }
  if (!map.getLayer(L.storage)) {
    map.addLayer({
      id: L.storage,
      type: 'circle',
      source: 'orbit-storage',
      paint: {
        'circle-radius': 3.5,
        'circle-color': p.green,
        'circle-opacity': 0.75,
        'circle-stroke-width': 1,
        'circle-stroke-color': p.panel,
      },
    });
  }
  if (!map.getLayer(L.facilities)) {
    map.addLayer({
      id: L.facilities,
      type: 'circle',
      source: 'orbit-facilities',
      paint: {
        'circle-radius': 7,
        'circle-color': [
          'case',
          ['==', ['get', 'atRisk'], true],
          p.red,
          p.amber,
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': p.ink,
      },
    });
  }
  if (!map.getLayer(L.demand)) {
    map.addLayer({
      id: L.demand,
      type: 'circle',
      source: 'orbit-demand',
      paint: {
        'circle-radius': 3,
        'circle-color': p.faint,
        'circle-opacity': 0.85,
      },
    });
  }
  if (!map.getLayer(L.hormuzRing)) {
    map.addLayer({
      id: L.hormuzRing,
      type: 'circle',
      source: 'orbit-hormuz',
      paint: {
        'circle-radius': 20,
        'circle-color':
          theme === 'dark' ? 'rgba(229,161,56,0.08)' : 'rgba(196,132,29,0.1)',
        'circle-stroke-width': 2,
        'circle-stroke-color': p.amber,
        'circle-opacity': 1,
      },
    });
  }
  if (!map.getLayer(L.hormuzCore)) {
    map.addLayer({
      id: L.hormuzCore,
      type: 'circle',
      source: 'orbit-hormuz',
      paint: {
        'circle-radius': 6,
        'circle-color': [
          'case',
          ['==', ['get', 'disrupted'], true],
          p.red,
          p.amber,
        ],
      },
    });
  }

  applyOverlayPaints(map, theme);

  // Keep shipping lines + particles above Natural Earth fills/borders.
  const stack = [
    L.routesGlow,
    L.routes,
    L.routeLabels,
    L.presRouteGlow,
    L.presRoutes,
    L.presRouteLabels,
    L.chokepoints,
    L.chokepointLabels,
    L.particles,
    L.suppliers,
    L.ports,
    L.storage,
    L.facilities,
    L.demand,
    L.hormuzRing,
    L.hormuzCore,
  ];
  for (const id of stack) {
    if (map.getLayer(id)) {
      try {
        map.moveLayer(id);
      } catch {
        /* ignore */
      }
    }
  }
}

function applyOverlayPaints(map: MapLibreMap, theme: 'dark' | 'light') {
  const p = overlayPalette(theme);
  const dark = theme === 'dark';

  if (map.getLayer(L.suppliers)) {
    map.setPaintProperty(L.suppliers, 'circle-color', p.dim);
    map.setPaintProperty(L.suppliers, 'circle-stroke-color', p.amber);
  }
  if (map.getLayer(L.ports)) {
    map.setPaintProperty(L.ports, 'circle-color', p.ink);
    map.setPaintProperty(L.ports, 'circle-stroke-color', p.stroke);
  }
  if (map.getLayer(L.storage)) {
    map.setPaintProperty(L.storage, 'circle-color', p.green);
    map.setPaintProperty(L.storage, 'circle-stroke-color', p.panel);
  }
  if (map.getLayer(L.facilities)) {
    map.setPaintProperty(L.facilities, 'circle-color', [
      'case',
      ['==', ['get', 'atRisk'], true],
      p.red,
      p.amber,
    ]);
    map.setPaintProperty(L.facilities, 'circle-stroke-color', p.ink);
  }
  if (map.getLayer(L.demand)) {
    map.setPaintProperty(L.demand, 'circle-color', p.faint);
  }
  if (map.getLayer(L.hormuzRing)) {
    map.setPaintProperty(
      L.hormuzRing,
      'circle-color',
      dark ? 'rgba(229,161,56,0.08)' : 'rgba(196,132,29,0.1)',
    );
    map.setPaintProperty(L.hormuzRing, 'circle-stroke-color', p.amber);
  }
  if (map.getLayer(L.hormuzCore)) {
    map.setPaintProperty(L.hormuzCore, 'circle-color', [
      'case',
      ['==', ['get', 'disrupted'], true],
      p.red,
      p.amber,
    ]);
  }
  if (map.getLayer(L.routeLabels)) {
    map.setPaintProperty(L.routeLabels, 'text-color', p.ink);
    map.setPaintProperty(L.routeLabels, 'text-halo-color', theme === 'dark' ? '#0a1628' : '#f4f0e6');
  }
  if (map.getLayer(L.presRouteLabels)) {
    map.setPaintProperty(L.presRouteLabels, 'text-color', p.ink);
    map.setPaintProperty(L.presRouteLabels, 'text-halo-color', theme === 'dark' ? '#0a1628' : '#f4f0e6');
  }
  if (map.getLayer(L.presRoutes)) {
    map.setPaintProperty(L.presRoutes, 'line-color', ['get', 'color']);
    map.setPaintProperty(L.presRoutes, 'line-width', ['get', 'lineWidth']);
    map.setPaintProperty(L.presRoutes, 'line-opacity', ['get', 'opacity']);
  }
  if (map.getLayer(L.chokepoints)) {
    map.setPaintProperty(L.chokepoints, 'circle-color', [
      'case',
      ['get', 'isScenarioTrigger'],
      p.red,
      p.amber,
    ]);
  }
  if (map.getLayer(L.chokepointLabels)) {
    map.setPaintProperty(L.chokepointLabels, 'text-color', p.ink);
    map.setPaintProperty(L.chokepointLabels, 'text-halo-color', theme === 'dark' ? '#0a1628' : '#f4f0e6');
  }
}

function attachGeoLabels(map: MapLibreMap): Marker[] {
  return GEO_LABELS.map((label) => {
    const el = document.createElement('div');
    el.className = 'orbit-geo-label';
    el.textContent = label.name;
    return new Marker({ element: el, anchor: 'center' })
      .setLngLat([label.lng, label.lat])
      .addTo(map);
  });
}

/**
 * Real-world ORBIT operations map.
 * Geography: local Natural Earth GeoJSON only — no map API keys / tile providers.
 */
export interface OrbitMapRef {
  flyToHormuz: () => void;
  refreshMap: () => void;
}

const OrbitMap = forwardRef<OrbitMapRef, OrbitMapProps>(({
  network,
  solved,
  className,
  camera = DEFAULT_CAMERA,
  cameraKey,
  interactive = true,
  showParticles = true,
  highlightRouteIds,
  filterStates,
  entityFilterStates,
  onSelect,
  children,
  onToggleInfoBar,
  infoBarVisible = true,
  controlsDisabled = false,
}, ref) => {
  // Use infoBarVisible directly from props (already has default value)
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const themeAppliedRef = useRef<'dark' | 'light' | null>(null);
  const [ready, setReady] = useState(false);
  const [landReady, setLandReady] = useState(false);
  const [overlaysReady, setOverlaysReady] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const { resolved } = useTheme();
  const theme = resolved;

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    flyToHormuz: () => {
      mapRef.current?.easeTo({
        center: [HORMUZ.lng, HORMUZ.lat],
        zoom: 5.4,
        duration: reducedMotion ? 0 : 1000,
      });
    },
    refreshMap: () => {
      const map = mapRef.current;
      if (!map) return;
      map.resize();
      // Re-hydrate data sources
      const geo = buildNetworkGeoJSON(network, solved, theme);
      const src = map.getSource('orbit-routes') as GeoJSONSource | undefined;
      if (src) src.setData(geo.routes);
      const presSrc = map.getSource('orbit-pres-routes') as GeoJSONSource | undefined;
      if (presSrc) presSrc.setData(geo.presentationRoutes);
      const presLabelSrc = map.getSource('orbit-pres-route-labels') as GeoJSONSource | undefined;
      if (presLabelSrc) presLabelSrc.setData(geo.presentationRouteLabels);
      const chokepointSrc = map.getSource('orbit-chokepoints') as GeoJSONSource | undefined;
      if (chokepointSrc) chokepointSrc.setData(geo.chokepoints);
    },
  }), [network, solved, theme, reducedMotion]);

  // Local refreshMap function for the Refresh Map button
  const refreshMap = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.resize();
    const geo = buildNetworkGeoJSON(network, solved, theme);
    const src = map.getSource('orbit-routes') as GeoJSONSource | undefined;
    if (src) src.setData(geo.routes);
    const presSrc = map.getSource('orbit-pres-routes') as GeoJSONSource | undefined;
    if (presSrc) presSrc.setData(geo.presentationRoutes);
    const presLabelSrc = map.getSource('orbit-pres-route-labels') as GeoJSONSource | undefined;
    if (presLabelSrc) presLabelSrc.setData(geo.presentationRouteLabels);
    const chokepointSrc = map.getSource('orbit-chokepoints') as GeoJSONSource | undefined;
    if (chokepointSrc) chokepointSrc.setData(geo.chokepoints);
  }, [network, solved, theme]);

  const geo = useMemo(
    () => buildNetworkGeoJSON(network, solved, theme),
    [network, solved, theme],
  );

  const filteredRoutes = useMemo(() => {
    if (!filterStates || filterStates.length === 0) return geo.routes;
    return {
      type: 'FeatureCollection' as const,
      features: geo.routes.features.filter((f) =>
        filterStates.includes(f.properties.state),
      ),
    };
  }, [geo.routes, filterStates]);

  const highlighted = useMemo(() => {
    if (!highlightRouteIds?.length) return filteredRoutes;
    const set = new Set(highlightRouteIds);
    return {
      type: 'FeatureCollection' as const,
      features: filteredRoutes.features.map((f) => ({
        ...f,
        properties: {
          ...f.properties,
          lineWidth: set.has(f.properties.id)
            ? f.properties.lineWidth * 1.6
            : f.properties.lineWidth * 0.45,
          color: set.has(f.properties.id)
            ? f.properties.color
            : theme === 'dark'
              ? '#2b354c'
              : '#b8af9c',
        },
      })),
    };
  }, [filteredRoutes, highlightRouteIds, theme]);

  // Entity type filtering
  const entityFilterArray = Array.isArray(entityFilterStates) ? entityFilterStates : entityFilterStates ? [entityFilterStates] : [];
  const shouldShowEntity = useMemo(() => {
    if (!entityFilterArray.length || entityFilterArray.includes('all')) return () => true;
    return (kind: string) => entityFilterArray.includes(kind as EntityFilter);
  }, [entityFilterArray]);

  const filteredSuppliers = useMemo(() => {
    if (!shouldShowEntity('suppliers')) return { type: 'FeatureCollection' as const, features: [] };
    return geo.suppliers;
  }, [geo.suppliers, shouldShowEntity]);

  const filteredPorts = useMemo(() => {
    if (!shouldShowEntity('ports')) return { type: 'FeatureCollection' as const, features: [] };
    return geo.ports;
  }, [geo.ports, shouldShowEntity]);

  const filteredFacilities = useMemo(() => {
    if (!shouldShowEntity('facilities')) return { type: 'FeatureCollection' as const, features: [] };
    return geo.facilities;
  }, [geo.facilities, shouldShowEntity]);

  const filteredStorage = useMemo(() => {
    if (!shouldShowEntity('storage')) return { type: 'FeatureCollection' as const, features: [] };
    return geo.storage;
  }, [geo.storage, shouldShowEntity]);

  const filteredDemand = useMemo(() => {
    if (!shouldShowEntity('demand')) return { type: 'FeatureCollection' as const, features: [] };
    return geo.demand;
  }, [geo.demand, shouldShowEntity]);

  const filteredChokepoints = useMemo(() => {
    if (!shouldShowEntity('chokepoints')) return { type: 'FeatureCollection' as const, features: [] };
    return geo.chokepoints;
  }, [geo.chokepoints, shouldShowEntity]);

  // Init map once — land GeoJSON is hydrated after `load` (not via empty URL race).
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    ensureMaplibreWorker();
    if (getWorkerUrl() !== LOCAL_MAPLIBRE_WORKER_URL) {
      setWorkerUrl(LOCAL_MAPLIBRE_WORKER_URL);
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const style = buildOrbitMapStyle(theme);
    themeAppliedRef.current = theme;

    const map = new MapLibreMap({
      container: containerRef.current,
      style,
      center: camera.center,
      zoom: camera.zoom,
      pitch: camera.pitch ?? 0,
      bearing: camera.bearing ?? 0,
      attributionControl: false,
      interactive,
      fadeDuration: prefersReduced ? 0 : 300,
      maxPitch: 45,
    });

    if (interactive) {
      map.addControl(
        new NavigationControl({ visualizePitch: false }),
        'top-right',
      );
    }

    const onError = (e: unknown) => {
      const msg =
        e && typeof e === 'object' && 'error' in e
          ? String((e as { error?: { message?: string } }).error?.message ?? '')
          : String(e);
      // Style-swap races can emit transient layer-query noise; ignore those.
      if (/does not exist in the map's style/i.test(msg)) return;
      console.error('[OrbitMap]', e);
    };
    map.on('error', onError);

    const resize = () => {
      try {
        map.resize();
      } catch {
        /* ignore */
      }
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => resize())
        : null;
    if (containerRef.current?.parentElement) {
      ro?.observe(containerRef.current.parentElement);
    }

    map.on('load', () => {
      const t = themeAppliedRef.current ?? theme;
      ensureOverlayLayers(map, t);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = attachGeoLabels(map);
      resize();
      setOverlaysReady(true);
      setReady(true);
      (window as unknown as { __ORBIT_MAP__?: MapLibreMap }).__ORBIT_MAP__ = map;

      void hydrateLandSource(map, t)
        .then((count) => {
          resize();
          setLandReady(true);
          if (process.env.NODE_ENV !== 'production') {
            console.info('[OrbitMap] land hydrated', {
              source: !!map.getSource(LAND_SOURCE_ID),
              fill: !!map.getLayer(LAND_LAYER_IDS.fill),
              outline: !!map.getLayer(LAND_LAYER_IDS.outline),
              features: count,
              routes: !!map.getLayer(L.routes),
            });
          }
        })
        .catch((err) => {
          console.error('[OrbitMap] land hydrate failed', err);
          setLandReady(true);
        });
    });

    // Safety: never leave the geography spinner up forever
    const landTimeout = window.setTimeout(() => setLandReady(true), 8000);

    const onWinResize = () => resize();
    window.addEventListener('resize', onWinResize);

    mapRef.current = map;

    return () => {
      window.clearTimeout(landTimeout);
      window.removeEventListener('resize', onWinResize);
      ro?.disconnect();
      map.off('error', onError);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      setReady(false);
      setLandReady(false);
      setOverlaysReady(false);
      themeAppliedRef.current = null;
      if (process.env.NODE_ENV !== 'production') {
        delete (window as unknown as { __ORBIT_MAP__?: MapLibreMap }).__ORBIT_MAP__;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme swap only when the user/system theme actually changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (themeAppliedRef.current === theme) return;

    const center = map.getCenter();
    const zoom = map.getZoom();
    const bearing = map.getBearing();
    const pitch = map.getPitch();

    themeAppliedRef.current = theme;
    setLandReady(false);
    setOverlaysReady(false);
    map.setStyle(buildOrbitMapStyle(theme));

    map.once('style.load', () => {
      ensureOverlayLayers(map, theme);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = attachGeoLabels(map);
      map.jumpTo({ center, zoom, bearing, pitch });
      map.resize();
      setOverlaysReady(true);
      void hydrateLandSource(map, theme)
        .then(() => {
          map.resize();
          setLandReady(true);
        })
        .catch(() => setLandReady(true));
    });
  }, [theme, ready]);

  // Push network overlays (after sources exist; re-run after theme style rebuild)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !overlaysReady) return;

    const apply = () => {
      if (!map.getSource('orbit-routes')) return;

      const set = (id: string, data: GeoJSON.FeatureCollection) => {
        const src = map.getSource(id) as GeoJSONSource | undefined;
        if (src) src.setData(data);
      };

      set('orbit-routes', highlighted);
      set('orbit-route-labels', geo.routeLabels);
      set('orbit-pres-routes', geo.presentationRoutes);
      set('orbit-pres-route-labels', geo.presentationRouteLabels);
      set('orbit-ports', filteredPorts);
      set('orbit-suppliers', filteredSuppliers);
      set('orbit-facilities', filteredFacilities);
      set('orbit-storage', filteredStorage);
      set('orbit-demand', filteredDemand);
      set('orbit-hormuz', geo.hormuz);
      set('orbit-chokepoints', filteredChokepoints);
    };

    // Do not gate on isStyleLoaded() alone — that raced once and left routes empty forever
    // while particles (raf loop) kept updating. Retry on idle + short timeouts.
    apply();
    const onIdle = () => apply();
    map.once('idle', onIdle);
    const t0 = window.setTimeout(apply, 0);
    const t1 = window.setTimeout(apply, 150);
    const t2 = window.setTimeout(apply, 500);
    return () => {
      map.off('idle', onIdle);
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [geo, highlighted, ready, overlaysReady]);

  // Particles
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !overlaysReady || !showParticles || reducedMotion) {
      const src = map?.getSource('orbit-particles') as GeoJSONSource | undefined;
      src?.setData({ type: 'FeatureCollection', features: [] });
      return;
    }
    if (!map.getSource('orbit-particles')) return;

    let frame = 0;
    let raf = 0;
    const tick = () => {
      frame += 1;
      const phase = (frame % 600) / 600;
      const particles = buildParticleCollection(geo.routeCoords, highlighted, phase);
      (map.getSource('orbit-particles') as GeoJSONSource | undefined)?.setData(particles);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [geo.routeCoords, highlighted, ready, overlaysReady, showParticles, reducedMotion]);

  // Camera
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const opts = {
      center: camera.center,
      zoom: camera.zoom,
      pitch: camera.pitch ?? 0,
      bearing: camera.bearing ?? 0,
    };
    if (reducedMotion) map.jumpTo(opts);
    else map.easeTo({ ...opts, duration: 1200 });
  }, [camera, cameraKey, ready, reducedMotion]);

  // Interaction — never query missing layers; throttle mousemove via rAF
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !overlaysReady || !onSelect) return;

    const CANDIDATE_LAYERS = [
      L.routes,
      L.ports,
      L.suppliers,
      L.facilities,
      L.storage,
      L.hormuzCore,
    ];

    const queryableLayers = () =>
      CANDIDATE_LAYERS.filter((id) => {
        try {
          return !!map.getLayer(id);
        } catch {
          return false;
        }
      });

    const safeQuery = (point: MapMouseEvent['point']) => {
      if (!map.isStyleLoaded()) return [];
      const layers = queryableLayers();
      if (layers.length === 0) return [];
      try {
        return map.queryRenderedFeatures(point, { layers });
      } catch {
        return [];
      }
    };

    const onClick = (e: MapMouseEvent) => {
      const feats = safeQuery(e.point);
      const f = feats[0];
      if (!f?.properties) {
        onSelect(null);
        return;
      }
      const layerId = f.layer?.id ?? '';
      const kind = (
        layerId.includes('route')
          ? 'route'
          : layerId.includes('port')
            ? 'port'
            : layerId.includes('supplier')
              ? 'supplier'
              : layerId.includes('facility')
                ? 'facility'
                : layerId.includes('storage')
                  ? 'storage'
                  : layerId.includes('hormuz')
                    ? 'hormuz'
                    : 'route'
      ) as NonNullable<MapSelection>['kind'];
      onSelect({
        kind,
        id: String(f.properties.id),
        props: f.properties as Record<string, unknown>,
      });
    };

    let raf = 0;
    let pending: MapMouseEvent | null = null;
    const setPointer = (e: MapMouseEvent) => {
      pending = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const ev = pending;
        pending = null;
        if (!ev) return;
        const feats = safeQuery(ev.point);
        map.getCanvas().style.cursor = feats.length ? 'pointer' : '';
      });
    };

    map.on('click', onClick);
    map.on('mousemove', setPointer);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      map.off('click', onClick);
      map.off('mousemove', setPointer);
      map.getCanvas().style.cursor = '';
    };
  }, [ready, overlaysReady, onSelect]);

  const flyToHormuz = useCallback(() => {
    mapRef.current?.easeTo({
      center: [HORMUZ.lng, HORMUZ.lat],
      zoom: 5.4,
      duration: reducedMotion ? 0 : 1000,
    });
  }, [reducedMotion]);

  return (
    <div className={`relative overflow-hidden bg-orbit-map-water ${className ?? ''}`}>
      {/*
        Wrapper owns absolute sizing. MapLibre sets `.maplibregl-map { position: relative }`,
        which overrides Tailwind `absolute` on the container and previously collapsed height to 0.
      */}
      <div className="absolute inset-0">
        <div ref={containerRef} className="h-full w-full" />
      </div>
      {(!ready || !landReady) && (
        <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center bg-orbit-bg/40">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
            {!ready ? 'Initializing map…' : 'Loading local geography…'}
          </p>
        </div>
      )}
      <button
        type="button"
          onClick={() => !controlsDisabled && flyToHormuz()}
          disabled={controlsDisabled}
          aria-disabled={controlsDisabled}
          className={`absolute bottom-3 left-3 z-10 border border-orbit-border bg-orbit-glass px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] touch-friendly ${controlsDisabled ? 'opacity-50 cursor-not-allowed' : 'text-orbit-ink-dim hover:text-orbit-amber'}`}
      >
        Focus Hormuz
      </button>
      <button
        type="button"
        onClick={() => !controlsDisabled && refreshMap()}
        disabled={controlsDisabled}
        aria-disabled={controlsDisabled}
        className={`absolute bottom-3 left-3 z-10 ml-20 border border-orbit-border bg-orbit-glass px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] touch-friendly ${controlsDisabled ? 'opacity-50 cursor-not-allowed' : 'text-orbit-ink-dim hover:text-orbit-amber'}`}
        title="Refresh map data"
      >
        Refresh Map
      </button>
      <button
        type="button"
        onClick={() => !controlsDisabled && onToggleInfoBar?.()}
        disabled={controlsDisabled}
        aria-disabled={controlsDisabled}
        className={`absolute bottom-3 right-3 z-10 border border-orbit-border bg-orbit-glass px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] touch-friendly ${controlsDisabled ? 'opacity-50 cursor-not-allowed' : 'text-orbit-ink-dim hover:text-orbit-amber'}`}
        title={infoBarVisible ? 'Hide info bars' : 'Show info bars'}
      >
        {infoBarVisible ? 'Hide Info' : 'Show Info'}
      </button>
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 mr-28 font-mono text-[8px] uppercase tracking-[0.1em] text-orbit-ink-faint">
        Natural Earth 50m · local GeoJSON · no map API
      </div>
      {infoBarVisible && children}
    </div>
  );
});

OrbitMap.displayName = 'OrbitMap';
export default OrbitMap;