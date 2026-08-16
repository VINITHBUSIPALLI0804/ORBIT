/**
 * ORBIT — Presentation-Only Route Corridors
 *
 * These routes are MODELED VISUALIZATION CORRIDORS for the map layer ONLY.
 * They do NOT feed the solver, DTFB, Transit Gap, OCI, or strategy scoring.
 * Operational calculations use only the solver network in data/network.ts.
 *
 * Purpose: make the map communicate a believable GLOBAL energy supply network.
 *
 * Disclaimer: "Network corridors shown are modeled visualization data.
 * Operational calculations use the ORBIT scenario engine."
 */

export type RouteType = 'primary' | 'secondary' | 'alternative' | 'disrupted' | 'blocked';

export type Corridor =
  | 'hormuz'
  | 'redSea'
  | 'capeOfGoodHope'
  | 'suez'
  | 'pipeline'
  | 'malacca'
  | 'indianOcean'
  | 'arabianSea'
  | 'bengalBay'
  | 'mediterranean';

export interface PresentationRoute {
  id: string;
  displayName: string;
  description: string;
  origin: { id: string; name: string; lat: number; lng: number };
  destination: { id: string; name: string; lat: number; lng: number };
  corridor: Corridor;
  routeType: RouteType;
  // Approximate transit context for presentation only
  transitContext: string;
  // For visual hierarchy
  opacity: number;
  lineWidth: number;
  // Related solver IDs where applicable (for inspector linking)
  relatedSolverRouteIds?: string[];
  relatedPortIds?: string[];
  relatedFacilityIds?: string[];
}

/**
 * Presentation route colors by route type (not corridor state)
 * These are for the visualization layer only
 */
export const PRESENTATION_ROUTE_COLORS: Record<RouteType, string> = {
  primary: '#3dd68c',
  secondary: '#4eaa7a',
  alternative: '#f0b429',
  disrupted: '#ff5c5c',
  blocked: '#8b93a7',
};

export const PRESENTATION_ROUTE_COLORS_LIGHT: Record<RouteType, string> = {
  primary: '#1a7a4c',
  secondary: '#2f8a5b',
  alternative: '#9a6700',
  disrupted: '#b91c1c',
  blocked: '#5c6578',
};

/**
 * Real-world maritime corridor metadata for context display
 */
export const CORRIDOR_INFO: Record<Corridor, {
  label: string;
  description: string;
  keyChokepoints: string[];
  approximateTransitDays: { min: number; max: number };
}> = {
  hormuz: {
    label: 'Hormuz Corridor',
    description: 'Primary Persian Gulf to Indian Ocean passage through the Strait of Hormuz.',
    keyChokepoints: ['Strait of Hormuz'],
    approximateTransitDays: { min: 5, max: 8 },
  },
  redSea: {
    label: 'Red Sea Corridor',
    description: 'Saudi Red Sea ports to Indian Ocean via Bab-el-Mandeb and Gulf of Aden.',
    keyChokepoints: ['Bab-el-Mandeb'],
    approximateTransitDays: { min: 10, max: 14 },
  },
  capeOfGoodHope: {
    label: 'Cape of Good Hope Corridor',
    description: 'Long-haul route around southern Africa, primary alternative when Hormuz/Suez are unavailable.',
    keyChokepoints: ['Cape of Good Hope'],
    approximateTransitDays: { min: 18, max: 45 },
  },
  suez: {
    label: 'Suez Canal Corridor',
    description: 'Mediterranean to Red Sea shortcut, critical for Europe/West Asia to Asia flows.',
    keyChokepoints: ['Suez Canal'],
    approximateTransitDays: { min: 12, max: 16 },
  },
  pipeline: {
    label: 'Pipeline / Fujairah Bypass',
    description: 'UAE east coast export via overland pipeline to Fujairah, bypassing Hormuz.',
    keyChokepoints: [],
    approximateTransitDays: { min: 5, max: 7 },
  },
  malacca: {
    label: 'Malacca Strait Corridor',
    description: 'Key Southeast Asian chokepoint for East Asia / Middle East flows.',
    keyChokepoints: ['Malacca Strait', 'Singapore Strait'],
    approximateTransitDays: { min: 8, max: 12 },
  },
  indianOcean: {
    label: 'Indian Ocean Direct',
    description: 'Open-ocean passages across the Indian Ocean basin.',
    keyChokepoints: [],
    approximateTransitDays: { min: 14, max: 22 },
  },
  arabianSea: {
    label: 'Arabian Sea Routes',
    description: 'Post-Hormuz / Red Sea entry into the Arabian Sea toward Indian ports.',
    keyChokepoints: [],
    approximateTransitDays: { min: 5, max: 10 },
  },
  bengalBay: {
    label: 'Bay of Bengal Routes',
    description: 'Northeast Indian Ocean toward eastern Indian ports and Bangladesh.',
    keyChokepoints: [],
    approximateTransitDays: { min: 7, max: 12 },
  },
  mediterranean: {
    label: 'Mediterranean Routes',
    description: 'Western Mediterranean to Suez or Gibraltar for onward transit.',
    keyChokepoints: ['Strait of Gibraltar', 'Suez Canal'],
    approximateTransitDays: { min: 10, max: 20 },
  },
};

/**
 * Modeled presentation corridors — NOT solver data.
 * Visual hierarchy: primary > secondary > alternative > disrupted > blocked
 */
export const PRESENTATION_ROUTES: PresentationRoute[] = [
  // ============================================================
  // PRIMARY CORRIDORS — Major established supply arteries
  // ============================================================

  // Hormuz primary (disrupted in baseline scenario)
  {
    id: 'pr-hormuz-basrah-sikka',
    displayName: 'Basrah → Sikka (Hormuz)',
    description: 'Primary Iraqi crude artery through Hormuz to Jamnagar.',
    origin: { id: 'p-basrah', name: 'Basrah Oil Terminal', lat: 29.68, lng: 48.81 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'hormuz',
    routeType: 'primary',
    transitContext: '~6 days · Major Iraqi crude artery',
    opacity: 1.0,
    lineWidth: 3.5,
    relatedSolverRouteIds: ['r-01'],
    relatedPortIds: ['p-basrah', 'p-sikka'],
    relatedFacilityIds: ['f-jam', 'f-man'],
  },
  {
    id: 'pr-hormuz-rastanura-sikka',
    displayName: 'Ras Tanura → Sikka (Hormuz)',
    description: 'Primary Saudi crude artery through Hormuz to Jamnagar.',
    origin: { id: 'p-rastanura', name: 'Ras Tanura', lat: 26.64, lng: 50.16 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'hormuz',
    routeType: 'primary',
    transitContext: '~7 days · Major Saudi crude artery',
    opacity: 1.0,
    lineWidth: 3.5,
    relatedSolverRouteIds: ['r-02'],
    relatedPortIds: ['p-rastanura', 'p-sikka'],
    relatedFacilityIds: ['f-jam', 'f-man'],
  },
  {
    id: 'pr-hormuz-rastanura-vadinar',
    displayName: 'Ras Tanura → Vadinar (Hormuz)',
    description: 'Saudi crude to Vadinar refinery via Hormuz.',
    origin: { id: 'p-rastanura', name: 'Ras Tanura', lat: 26.64, lng: 50.16 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'hormuz',
    routeType: 'primary',
    transitContext: '~7 days · Saudi crude to Vadinar',
    opacity: 1.0,
    lineWidth: 3.0,
    relatedSolverRouteIds: ['r-03'],
    relatedPortIds: ['p-rastanura', 'p-vadinar'],
    relatedFacilityIds: ['f-vad'],
  },
  // Pipeline / Fujairah bypass (primary - bypasses Hormuz)
  {
    id: 'pr-pipeline-fujairah-vadinar',
    displayName: 'Fujairah → Vadinar (Pipeline Bypass)',
    description: 'UAE pipeline bypass via Fujairah to Vadinar — avoids Hormuz.',
    origin: { id: 'p-fujairah', name: 'Fujairah', lat: 25.17, lng: 56.37 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'pipeline',
    routeType: 'primary',
    transitContext: '~7 days · Pipeline bypass route',
    opacity: 1.0,
    lineWidth: 3.0,
    relatedSolverRouteIds: ['r-04'],
    relatedPortIds: ['p-fujairah', 'p-vadinar'],
    relatedFacilityIds: ['f-vad', 'f-koc'],
  },
  // Red Sea primary
  {
    id: 'pr-redsea-yanbu-sikka',
    displayName: 'Yanbu → Sikka (Red Sea)',
    description: 'Saudi Red Sea export to Jamnagar via Bab-el-Mandeb.',
    origin: { id: 'p-yanbu', name: 'Yanbu', lat: 24.09, lng: 38.06 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'redSea',
    routeType: 'primary',
    transitContext: '~13 days · Red Sea alternative',
    opacity: 0.9,
    lineWidth: 2.8,
    relatedSolverRouteIds: ['r-05'],
    relatedPortIds: ['p-yanbu', 'p-sikka'],
    relatedFacilityIds: ['f-man'],
  },
  // Cape primary
  {
    id: 'pr-cape-bonny-vadinar',
    displayName: 'Bonny → Vadinar (Cape of Good Hope)',
    description: 'Nigerian crude around Cape of Good Hope to Vadinar.',
    origin: { id: 'p-bonny', name: 'Bonny Terminal', lat: 4.42, lng: 7.16 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'capeOfGoodHope',
    routeType: 'primary',
    transitContext: '~19 days · West Africa to India via Cape',
    opacity: 0.85,
    lineWidth: 2.5,
    relatedSolverRouteIds: ['r-06'],
    relatedPortIds: ['p-bonny', 'p-vadinar'],
    relatedFacilityIds: ['f-vad'],
  },
  {
    id: 'pr-cape-bonny-sikka',
    displayName: 'Bonny → Sikka (Cape of Good Hope)',
    description: 'Nigerian crude around Cape to Jamnagar.',
    origin: { id: 'p-bonny', name: 'Bonny Terminal', lat: 4.42, lng: 7.16 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'capeOfGoodHope',
    routeType: 'primary',
    transitContext: '~20 days · West Africa to Jamnagar via Cape',
    opacity: 0.85,
    lineWidth: 2.5,
    relatedSolverRouteIds: ['r-07'],
    relatedPortIds: ['p-bonny', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },
  // US Gulf primary
  {
    id: 'pr-cape-houston-sikka',
    displayName: 'US Gulf → Sikka (Cape of Good Hope)',
    description: 'US crude around Cape of Good Hope to Jamnagar.',
    origin: { id: 'p-houston', name: 'Houston / US Gulf', lat: 29.73, lng: -95.06 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'capeOfGoodHope',
    routeType: 'primary',
    transitContext: '~41 days · US Gulf to India via Cape',
    opacity: 0.7,
    lineWidth: 2.0,
    relatedSolverRouteIds: ['r-08'],
    relatedPortIds: ['p-houston', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },

  // ============================================================
  // SECONDARY CORRIDORS — Supporting supply paths
  // ============================================================

  // Additional Persian Gulf routes
  {
    id: 'sec-hormuz-basrah-vadinar',
    displayName: 'Basrah → Vadinar (Hormuz)',
    description: 'Iraqi crude alternative to Vadinar refinery.',
    origin: { id: 'p-basrah', name: 'Basrah Oil Terminal', lat: 29.68, lng: 48.81 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'hormuz',
    routeType: 'secondary',
    transitContext: '~7 days · Iraqi crude to Vadinar',
    opacity: 0.7,
    lineWidth: 2.0,
    relatedPortIds: ['p-basrah', 'p-vadinar'],
    relatedFacilityIds: ['f-vad'],
  },
  {
    id: 'sec-hormuz-rastanura-sikka-via-kuwait',
    displayName: 'Ras Tanura → Sikka via Kuwait (Hormuz)',
    description: 'Saudi crude via Kuwait loading to Jamnagar.',
    origin: { id: 'p-rastanura', name: 'Ras Tanura', lat: 26.64, lng: 50.16 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'hormuz',
    routeType: 'secondary',
    transitContext: '~7 days · Via Kuwait lightering',
    opacity: 0.6,
    lineWidth: 1.8,
    relatedPortIds: ['p-rastanura', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },
  // Red Sea secondary
  {
    id: 'sec-redsea-yanbu-vadinar',
    displayName: 'Yanbu → Vadinar (Red Sea)',
    description: 'Saudi Red Sea crude alternative to Vadinar.',
    origin: { id: 'p-yanbu', name: 'Yanbu', lat: 24.09, lng: 38.06 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'redSea',
    routeType: 'secondary',
    transitContext: '~14 days · Red Sea to Vadinar',
    opacity: 0.65,
    lineWidth: 2.0,
    relatedPortIds: ['p-yanbu', 'p-vadinar'],
    relatedFacilityIds: ['f-vad'],
  },
  // Suez secondary
  {
    id: 'sec-suez-yanbu-sikka',
    displayName: 'Yanbu → Sikka (Suez Canal)',
    description: 'Saudi Red Sea via Suez to Jamnagar — when canal is open.',
    origin: { id: 'p-yanbu', name: 'Yanbu', lat: 24.09, lng: 38.06 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'suez',
    routeType: 'secondary',
    transitContext: '~14 days · Suez Canal route',
    opacity: 0.6,
    lineWidth: 1.8,
    relatedPortIds: ['p-yanbu', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },
  // Cape secondary - longer haul
  {
    id: 'sec-cape-houston-vadinar',
    displayName: 'US Gulf → Vadinar (Cape of Good Hope)',
    description: 'US crude around Cape to Vadinar refinery.',
    origin: { id: 'p-houston', name: 'Houston / US Gulf', lat: 29.73, lng: -95.06 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'capeOfGoodHope',
    routeType: 'secondary',
    transitContext: '~42 days · US Gulf to Vadinar via Cape',
    opacity: 0.55,
    lineWidth: 1.6,
    relatedPortIds: ['p-houston', 'p-vadinar'],
    relatedFacilityIds: ['f-vad'],
  },
  // Indian Ocean direct
  {
    id: 'sec-indian-ocean-fujairah-sikka',
    displayName: 'Fujairah → Sikka (Indian Ocean)',
    description: 'Fujairah export direct across Arabian Sea to Jamnagar.',
    origin: { id: 'p-fujairah', name: 'Fujairah', lat: 25.17, lng: 56.37 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'indianOcean',
    routeType: 'secondary',
    transitContext: '~8 days · Fujairah direct to Jamnagar',
    opacity: 0.6,
    lineWidth: 2.0,
    relatedPortIds: ['p-fujairah', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },

  // ============================================================
  // ALTERNATIVE / REPLACEMENT CORRIDORS — Disruption responses
  // ============================================================

  // Cape alternatives when Hormuz disrupted
  {
    id: 'alt-cape-basrah-sikka',
    displayName: 'Basrah → Sikka (Cape Alternative)',
    description: 'Iraqi crude rerouted around Cape when Hormuz is closed.',
    origin: { id: 'p-basrah', name: 'Basrah Oil Terminal', lat: 29.68, lng: 48.81 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'capeOfGoodHope',
    routeType: 'alternative',
    transitContext: '~22 days · Hormuz bypass via Cape',
    opacity: 0.5,
    lineWidth: 1.6,
    relatedPortIds: ['p-basrah', 'p-sikka'],
    relatedFacilityIds: ['f-jam', 'f-man'],
  },
  {
    id: 'alt-cape-rastanura-sikka',
    displayName: 'Ras Tanura → Sikka (Cape Alternative)',
    description: 'Saudi crude rerouted around Cape when Hormuz is closed.',
    origin: { id: 'p-rastanura', name: 'Ras Tanura', lat: 26.64, lng: 50.16 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'capeOfGoodHope',
    routeType: 'alternative',
    transitContext: '~23 days · Hormuz bypass via Cape',
    opacity: 0.5,
    lineWidth: 1.6,
    relatedPortIds: ['p-rastanura', 'p-sikka'],
    relatedFacilityIds: ['f-jam', 'f-man'],
  },
  {
    id: 'alt-cape-fujairah-sikka',
    displayName: 'Fujairah → Sikka (Cape Alternative)',
    description: 'Fujairah export rerouted around Cape when Hormuz is closed.',
    origin: { id: 'p-fujairah', name: 'Fujairah', lat: 25.17, lng: 56.37 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'capeOfGoodHope',
    routeType: 'alternative',
    transitContext: '~24 days · Hormuz bypass via Cape',
    opacity: 0.45,
    lineWidth: 1.4,
    relatedPortIds: ['p-fujairah', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },
  // Red Sea alternatives
  {
    id: 'alt-redsea-yanbu-vadinar',
    displayName: 'Yanbu → Vadinar (Red Sea Alternative)',
    description: 'Saudi Red Sea alternative when Hormuz is closed.',
    origin: { id: 'p-yanbu', name: 'Yanbu', lat: 24.09, lng: 38.06 },
    destination: { id: 'p-vadinar', name: 'Vadinar SPM', lat: 22.42, lng: 69.72 },
    corridor: 'redSea',
    routeType: 'alternative',
    transitContext: '~14 days · Red Sea alternative',
    opacity: 0.5,
    lineWidth: 1.6,
    relatedPortIds: ['p-yanbu', 'p-vadinar'],
    relatedFacilityIds: ['f-vad'],
  },
  // Malacca / East Asia alternatives
  {
    id: 'alt-malacca-bonny-sikka',
    displayName: 'Bonny → Sikka (Malacca Alternative)',
    description: 'West African crude via Malacca Strait to Jamnagar.',
    origin: { id: 'p-bonny', name: 'Bonny Terminal', lat: 4.42, lng: 7.16 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'malacca',
    routeType: 'alternative',
    transitContext: '~25 days · Around Africa + Malacca',
    opacity: 0.4,
    lineWidth: 1.2,
    relatedPortIds: ['p-bonny', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },
  {
    id: 'alt-malacca-houston-sikka',
    displayName: 'US Gulf → Sikka (Malacca Alternative)',
    description: 'US crude via Panama + Malacca to Jamnagar.',
    origin: { id: 'p-houston', name: 'Houston / US Gulf', lat: 29.73, lng: -95.06 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'malacca',
    routeType: 'alternative',
    transitContext: '~45 days · Panama + Malacca route',
    opacity: 0.35,
    lineWidth: 1.0,
    relatedPortIds: ['p-houston', 'p-sikka'],
    relatedFacilityIds: ['f-jam'],
  },

  // ============================================================
  // DISRUPTED CORRIDORS — Currently unavailable in baseline
  // ============================================================

  {
    id: 'dis-hormuz-all',
    displayName: 'All Hormuz Corridor Routes',
    description: 'Entire Hormuz corridor disrupted in baseline scenario.',
    origin: { id: 'p-basrah', name: 'Basrah Oil Terminal', lat: 29.68, lng: 48.81 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'hormuz',
    routeType: 'disrupted',
    transitContext: 'DISRUPTED — 90-day closure',
    opacity: 0.8,
    lineWidth: 3.0,
    relatedPortIds: ['p-basrah', 'p-rastanura', 'p-fujairah', 'p-sikka', 'p-vadinar'],
    relatedFacilityIds: ['f-jam', 'f-man', 'f-vad'],
  },

  // ============================================================
  // BLOCKED ROUTES — Incompatible crude grades
  // ============================================================

  {
    id: 'blk-hormuz-murban-man',
    displayName: 'Murban → Mangalore (Blocked by API ceiling)',
    description: 'Murban (40° API) exceeds Mangalore 38° API ceiling.',
    origin: { id: 'p-fujairah', name: 'Fujairah', lat: 25.17, lng: 56.37 },
    destination: { id: 'p-sikka', name: 'Sikka Marine Terminal', lat: 22.43, lng: 69.84 },
    corridor: 'hormuz',
    routeType: 'blocked',
    transitContext: 'BLOCKED — Crude grade incompatible with Mangalore',
    opacity: 0.4,
    lineWidth: 1.4,
    relatedPortIds: ['p-fujairah', 'p-sikka'],
    relatedFacilityIds: ['f-man'],
  },
];

/**
 * Chokepoint markers for the map
 */
export interface Chokepoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  corridors: Corridor[];
  description: string;
  isScenarioTrigger: boolean;
}

export const CHOKEPOINTS: Chokepoint[] = [
  {
    id: 'chokepoint-hormuz',
    name: 'Strait of Hormuz',
    lat: 26.5667,
    lng: 56.25,
    corridors: ['hormuz'],
    description: 'World\'s most critical oil chokepoint. ~20% of global oil passes daily. Closure forces all Persian Gulf exports onto longer alternatives.',
    isScenarioTrigger: true,
  },
  {
    id: 'chokepoint-babelmandeb',
    name: 'Bab-el-Mandeb',
    lat: 12.5833,
    lng: 43.3333,
    corridors: ['redSea', 'suez'],
    description: 'Gateway between Red Sea and Gulf of Aden. Closure blocks Red Sea and Suez corridors.',
    isScenarioTrigger: false,
  },
  {
    id: 'chokepoint-suez',
    name: 'Suez Canal',
    lat: 30.5667,
    lng: 32.3333,
    corridors: ['suez'],
    description: 'Critical shortcut between Mediterranean and Red Sea. Saves ~7-10 days vs Cape route.',
    isScenarioTrigger: false,
  },
  {
    id: 'chokepoint-cape',
    name: 'Cape of Good Hope',
    lat: -34.3587,
    lng: 18.4719,
    corridors: ['capeOfGoodHope'],
    description: 'Southern Africa rounding. Primary alternative when Hormuz/Suez are unavailable. Adds 10-25 days transit.',
    isScenarioTrigger: false,
  },
  {
    id: 'chokepoint-malacca',
    name: 'Malacca Strait',
    lat: 2.75,
    lng: 101.25,
    corridors: ['malacca'],
    description: 'Primary Southeast Asia chokepoint. Connects Indian Ocean to South China Sea. Handles ~25% of global maritime trade.',
    isScenarioTrigger: false,
  },
  {
    id: 'chokepoint-gibraltar',
    name: 'Strait of Gibraltar',
    lat: 35.9,
    lng: -5.45,
    corridors: ['mediterranean'],
    description: 'Mediterranean gateway to Atlantic. Alternative to Suez for Europe-Asia flows.',
    isScenarioTrigger: false,
  },
];

/**
 * Network summary counts for UI display
 */
export function getNetworkSummary() {
  const routes = PRESENTATION_ROUTES;
  return {
    primaryCorridors: routes.filter(r => r.routeType === 'primary').length,
    secondaryCorridors: routes.filter(r => r.routeType === 'secondary').length,
    alternativeCorridors: routes.filter(r => r.routeType === 'alternative').length,
    disruptedCorridors: routes.filter(r => r.routeType === 'disrupted').length,
    blockedCorridors: routes.filter(r => r.routeType === 'blocked').length,
    totalRoutes: routes.length,
    chokepoints: CHOKEPOINTS.length,
    uniquePorts: new Set(routes.flatMap(r => [r.origin.id, r.destination.id])).size,
    uniqueCorridors: new Set(routes.map(r => r.corridor)).size,
  };
}