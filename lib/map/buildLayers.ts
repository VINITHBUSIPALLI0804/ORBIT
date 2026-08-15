import type { Feature, FeatureCollection, LineString, Point } from 'geojson';
import type { Network, SolvedState } from '@/types/orbit';
import {
  DEMAND_COORDS,
  FACILITY_COORDS,
  HORMUZ,
  STORAGE_COORDS,
  SUPPLIER_COORDS,
} from '@/data/presentationCoords';
import { shippingArc, type LngLat } from '@/lib/map/greatCircle';
import {
  ROUTE_COLORS,
  ROUTE_COLORS_LIGHT,
  blockedRouteIdsFromSolved,
  routeVisualState,
  type RouteVisualState,
} from '@/lib/map/routeState';

export interface RouteFeatureProps {
  id: string;
  state: RouteVisualState;
  corridor: string;
  transitDays: number;
  capacityKbd: number;
  volumeKbd: number;
  originName: string;
  destName: string;
  status: string;
  color: string;
  lineWidth: number;
  freightUsdBbl: number;
  warRiskPct: number;
}

function emptyFC<T extends GeoJSON.Geometry>(): FeatureCollection<T> {
  return { type: 'FeatureCollection', features: [] };
}

export function buildNetworkGeoJSON(
  network: Network,
  solved: SolvedState,
  theme: 'dark' | 'light',
): {
  routes: FeatureCollection<LineString, RouteFeatureProps>;
  ports: FeatureCollection<Point>;
  suppliers: FeatureCollection<Point>;
  facilities: FeatureCollection<Point>;
  storage: FeatureCollection<Point>;
  demand: FeatureCollection<Point>;
  hormuz: FeatureCollection<Point>;
  routeCoords: Map<string, LngLat[]>;
} {
  const hormuzClosed = solved.scenario.durationDays > 0;
  const blockedIds = blockedRouteIdsFromSolved(network, solved);
  const colors = theme === 'dark' ? ROUTE_COLORS : ROUTE_COLORS_LIGHT;
  const portsById = new Map(network.ports.map((p) => [p.id, p]));
  const routeCoords = new Map<string, LngLat[]>();

  const volumeByRoute = new Map<string, number>();
  for (const a of network.allocations) {
    volumeByRoute.set(a.routeId, (volumeByRoute.get(a.routeId) ?? 0) + a.volumeKbd);
  }

  const routeFeatures: Feature<LineString, RouteFeatureProps>[] = [];
  for (const route of network.routes) {
    const origin = portsById.get(route.originPortId);
    const dest = portsById.get(route.destPortId);
    if (!origin || !dest) continue;

    const from: LngLat = [origin.lng, origin.lat];
    const to: LngLat = [dest.lng, dest.lat];
    const coords = shippingArc(from, to, route.corridor);
    routeCoords.set(route.id, coords);

    const state = routeVisualState(route, hormuzClosed, blockedIds);
    const volume = volumeByRoute.get(route.id) ?? 0;
    const lineWidth = Math.max(2.5, Math.min(5, 2.2 + volume / 140));

    routeFeatures.push({
      type: 'Feature',
      properties: {
        id: route.id,
        state,
        corridor: route.corridor,
        transitDays: route.transitDays,
        capacityKbd: route.capacityKbd,
        volumeKbd: volume,
        originName: origin.name,
        destName: dest.name,
        status: route.status,
        color: colors[state],
        lineWidth,
        freightUsdBbl: route.freightUsdBbl,
        warRiskPct: route.warRiskPct,
      },
      geometry: { type: 'LineString', coordinates: coords },
    });
  }

  const portFeatures: Feature<Point>[] = network.ports.map((p) => ({
    type: 'Feature',
    properties: {
      id: p.id,
      kind: 'port',
      name: p.name,
      country: p.country,
      corridor: p.corridor,
      throughputKbd: p.throughputKbd,
    },
    geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
  }));

  const supplierFeatures: Feature<Point>[] = [];
  for (const s of network.suppliers) {
    const c = SUPPLIER_COORDS[s.id];
    if (!c) continue;
    supplierFeatures.push({
      type: 'Feature',
      properties: {
        id: s.id,
        kind: 'supplier',
        name: s.name,
        grade: s.grade,
        country: s.country,
        corridor: s.corridor,
        volumeKbd: s.nominalVolumeKbd,
        api: s.apiGravity,
        sulphur: s.sulphurPct,
      },
      geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
    });
  }

  const facilityFeatures: Feature<Point>[] = [];
  for (const f of network.facilities) {
    const c = FACILITY_COORDS[f.id];
    if (!c) continue;
    const state = solved.facilityStates.find((s) => s.facilityId === f.id);
    facilityFeatures.push({
      type: 'Feature',
      properties: {
        id: f.id,
        kind: 'facility',
        name: f.name,
        location: f.location,
        criticality: f.criticality,
        atRisk: state?.atRisk ?? false,
        breachDay: state?.breachDay ?? null,
        coveragePct: state?.coveragePct ?? null,
        daysOfCover: state?.daysOfCover ?? null,
      },
      geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
    });
  }

  const storageFeatures: Feature<Point>[] = [];
  for (const h of network.storageHubs) {
    const c = STORAGE_COORDS[h.id];
    if (!c) continue;
    const usableInventory = Math.max(0, h.currentKbbl - h.minOperatingKbbl);
    storageFeatures.push({
      type: 'Feature',
      properties: {
        id: h.id,
        kind: 'storage',
        name: h.name,
        facilityId: h.facilityId,
        currentKbbl: h.currentKbbl,
        capacityKbbl: h.capacityKbbl,
        usableInventoryKbbl: usableInventory,
        minOperatingKbbl: h.minOperatingKbbl,
      },
      geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
    });
  }

  const demandFeatures: Feature<Point>[] = Object.entries(DEMAND_COORDS).map(
    ([id, c]) => ({
      type: 'Feature',
      properties: { id, kind: 'demand', name: id.replace('demand-', 'Demand · ') },
      geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
    }),
  );

  const hormuz: FeatureCollection<Point> = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          id: HORMUZ.id,
          kind: 'hormuz',
          name: HORMUZ.label,
          disrupted: hormuzClosed,
        },
        geometry: { type: 'Point', coordinates: [HORMUZ.lng, HORMUZ.lat] },
      },
    ],
  };

  return {
    routes: { type: 'FeatureCollection', features: routeFeatures },
    ports: { type: 'FeatureCollection', features: portFeatures },
    suppliers: { type: 'FeatureCollection', features: supplierFeatures },
    facilities: { type: 'FeatureCollection', features: facilityFeatures },
    storage: { type: 'FeatureCollection', features: storageFeatures },
    demand: { type: 'FeatureCollection', features: demandFeatures },
    hormuz,
    routeCoords,
  };
}

export function buildParticleCollection(
  routeCoords: Map<string, LngLat[]>,
  routes: FeatureCollection<LineString, RouteFeatureProps>,
  phase: number,
): FeatureCollection<Point> {
  const features: Feature<Point>[] = [];
  for (const f of routes.features) {
    const coords = routeCoords.get(f.properties.id);
    if (!coords || coords.length < 2) continue;
    if (f.properties.state === 'blocked') continue;

    const count = f.properties.state === 'disrupted' ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const t = (phase * (f.properties.state === 'disrupted' ? 0.35 : 0.55) + i / count) % 1;
      // reverse visual for disrupted (flow dying out) — still eastbound but slower
      const [lng, lat] = (() => {
        const idx = t * (coords.length - 1);
        const lo = Math.floor(idx);
        const hi = Math.min(lo + 1, coords.length - 1);
        const frac = idx - lo;
        return [
          coords[lo][0] + (coords[hi][0] - coords[lo][0]) * frac,
          coords[lo][1] + (coords[hi][1] - coords[lo][1]) * frac,
        ] as LngLat;
      })();
      features.push({
        type: 'Feature',
        properties: {
          routeId: f.properties.id,
          state: f.properties.state,
          color: f.properties.color,
        },
        geometry: { type: 'Point', coordinates: [lng, lat] },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

export { emptyFC };
