/**
 * UI-only presentation coordinates for entities that lack lat/lng in the solver
 * network model. These values are for geographic visualization exclusively —
 * they never feed calculations, DTFB, Transit Gap, OCI, or strategy scoring.
 *
 * Ports already carry real coordinates in data/network.ts and are not duplicated here.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

/** Strait of Hormuz — real chokepoint for disruption marker / camera focus. */
export const HORMUZ: LatLng & { id: string; label: string } = {
  id: 'hormuz',
  label: 'Strait of Hormuz',
  lat: 26.5667,
  lng: 56.25,
};

/**
 * Supplier origin markers — placed near the physical lifting region associated
 * with each grade (presentation only).
 */
export const SUPPLIER_COORDS: Record<string, LatLng> = {
  's-basrah-med': { lat: 30.05, lng: 47.95 },
  's-basrah-heavy': { lat: 29.95, lng: 48.35 },
  's-arab-medium': { lat: 26.85, lng: 49.95 },
  's-arab-light': { lat: 26.55, lng: 50.05 },
  's-murban': { lat: 24.15, lng: 54.45 },
  's-arab-light-yanbu': { lat: 24.15, lng: 38.15 },
  's-bonny-light': { lat: 4.55, lng: 7.25 },
  's-wti-midland': { lat: 31.85, lng: -102.08 },
};

/**
 * Refinery / facility markers — real plant regions; offset slightly from inbound
 * ports so both remain readable on the map.
 */
export const FACILITY_COORDS: Record<string, LatLng> = {
  'f-jam': { lat: 22.38, lng: 69.88 }, // Jamnagar West
  'f-vad': { lat: 22.35, lng: 69.68 }, // Vadinar
  'f-man': { lat: 12.92, lng: 74.85 }, // Mangalore
  'f-koc': { lat: 9.97, lng: 76.27 }, // Kochi
};

/** Storage hubs sit at their facility for presentation. */
export const STORAGE_COORDS: Record<string, LatLng> = {
  'st-jam-crude': FACILITY_COORDS['f-jam'],
  'st-jam-strategic': { lat: 22.45, lng: 69.9 },
  'st-vad-crude': FACILITY_COORDS['f-vad'],
  'st-man-crude': FACILITY_COORDS['f-man'],
  'st-koc-crude': FACILITY_COORDS['f-koc'],
};

/** Demand sinks — domestic offtake near each refining region. */
export const DEMAND_COORDS: Record<string, LatLng> = {
  'demand-jam': { lat: 22.55, lng: 70.15 },
  'demand-vad': { lat: 22.2, lng: 69.55 },
  'demand-man': { lat: 13.05, lng: 74.95 },
  'demand-koc': { lat: 10.05, lng: 76.35 },
};

export function getSupplierCoord(id: string): LatLng | null {
  return SUPPLIER_COORDS[id] ?? null;
}

export function getFacilityCoord(id: string): LatLng | null {
  return FACILITY_COORDS[id] ?? null;
}
