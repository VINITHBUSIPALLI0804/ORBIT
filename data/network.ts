/**
 * ORBIT — the single network dataset.
 *
 * ⚠ ILLUSTRATIVE SYNTHETIC DATA. Every figure below is invented for the
 * prototype. Place names are real geography; the volumes, inventories, prices,
 * slate envelopes and contracts attached to them are not, and are not claimed
 * to describe any actual company, facility or cargo. Public-domain figures
 * (corridor throughput, bypass capacity, voyage days) will be verified
 * separately before any are surfaced prominently in the final prototype.
 *
 * THIS IS THE ONLY PLACE BUSINESS NUMBERS MAY BE DEFINED.
 * No component, chart or page may introduce its own.
 */

import type {
  Alert,
  DemandContract,
  Facility,
  LedgerEntry,
  Network,
  Port,
  Route,
  Scenario,
  StorageHub,
  StrategyTemplate,
  Supplier,
  SupplyAllocation,
  Vessel,
} from '@/types/orbit';

/* ------------------------------------------------------------------ */
/* Ports                                                               */
/* ------------------------------------------------------------------ */

export const ports: Port[] = [
  {
    id: 'p-basrah',
    name: 'Basrah Oil Terminal',
    country: 'Iraq',
    lat: 29.68,
    lng: 48.81,
    throughputKbd: 3400,
    berths: 4,
    draftM: 21,
    congestionDays: 1.2,
    corridor: 'hormuz',
    isSingleBerth: false,
  },
  {
    id: 'p-rastanura',
    name: 'Ras Tanura',
    country: 'Saudi Arabia',
    lat: 26.64,
    lng: 50.16,
    throughputKbd: 4800,
    berths: 6,
    draftM: 23,
    congestionDays: 0.6,
    corridor: 'hormuz',
    isSingleBerth: false,
  },
  {
    id: 'p-fujairah',
    name: 'Fujairah',
    country: 'United Arab Emirates',
    lat: 25.17,
    lng: 56.37,
    throughputKbd: 1500,
    berths: 3,
    draftM: 20,
    congestionDays: 2.4,
    corridor: 'pipeline',
    isSingleBerth: false,
  },
  {
    id: 'p-yanbu',
    name: 'Yanbu',
    country: 'Saudi Arabia',
    lat: 24.09,
    lng: 38.06,
    throughputKbd: 1900,
    berths: 3,
    draftM: 19,
    congestionDays: 1.8,
    corridor: 'redSea',
    isSingleBerth: false,
  },
  {
    id: 'p-bonny',
    name: 'Bonny Terminal',
    country: 'Nigeria',
    lat: 4.42,
    lng: 7.16,
    throughputKbd: 1100,
    berths: 2,
    draftM: 18,
    congestionDays: 2.1,
    corridor: 'capeOfGoodHope',
    isSingleBerth: false,
  },
  {
    id: 'p-houston',
    name: 'Houston / US Gulf',
    country: 'United States',
    lat: 29.73,
    lng: -95.06,
    throughputKbd: 2600,
    berths: 5,
    draftM: 17,
    congestionDays: 1.4,
    corridor: 'capeOfGoodHope',
    isSingleBerth: false,
  },
  {
    id: 'p-sikka',
    name: 'Sikka Marine Terminal',
    country: 'India',
    lat: 22.43,
    lng: 69.84,
    throughputKbd: 1500,
    berths: 3,
    draftM: 22,
    congestionDays: 1.1,
    corridor: 'hormuz',
    isSingleBerth: false,
  },
  {
    id: 'p-vadinar',
    name: 'Vadinar SPM',
    country: 'India',
    lat: 22.42,
    lng: 69.72,
    throughputKbd: 850,
    berths: 1,
    draftM: 25,
    congestionDays: 1.7,
    corridor: 'hormuz',
    // Single-point mooring: one failure takes the whole discharge lane out.
    isSingleBerth: true,
  },
];

/* ------------------------------------------------------------------ */
/* Suppliers                                                           */
/* ------------------------------------------------------------------ */

export const suppliers: Supplier[] = [
  {
    id: 's-basrah-med',
    name: 'SOMO — Basrah Medium',
    country: 'Iraq',
    grade: 'Basrah Medium',
    apiGravity: 29.5,
    sulphurPct: 2.85,
    nominalVolumeKbd: 420,
    availabilityPct: 100,
    fobPriceUsdBbl: 78.4,
    corridor: 'hormuz',
    reliabilityScore: 88,
    contractType: 'term',
  },
  {
    id: 's-basrah-heavy',
    name: 'SOMO — Basrah Heavy',
    country: 'Iraq',
    grade: 'Basrah Heavy',
    apiGravity: 24.7,
    // Exceeds every facility sulphur envelope in this network. Present in the
    // dataset precisely so the solver has a substitution it must refuse.
    sulphurPct: 3.9,
    nominalVolumeKbd: 180,
    availabilityPct: 95,
    fobPriceUsdBbl: 72.1,
    corridor: 'hormuz',
    reliabilityScore: 84,
    contractType: 'spot',
  },
  {
    id: 's-arab-medium',
    name: 'Aramco — Arab Medium',
    country: 'Saudi Arabia',
    grade: 'Arab Medium',
    apiGravity: 30.2,
    sulphurPct: 2.55,
    nominalVolumeKbd: 350,
    availabilityPct: 100,
    fobPriceUsdBbl: 80.9,
    corridor: 'hormuz',
    reliabilityScore: 94,
    contractType: 'term',
  },
  {
    id: 's-arab-light',
    name: 'Aramco — Arab Light (Gulf lifting)',
    country: 'Saudi Arabia',
    grade: 'Arab Light',
    apiGravity: 32.8,
    sulphurPct: 1.95,
    nominalVolumeKbd: 320,
    availabilityPct: 100,
    fobPriceUsdBbl: 83.2,
    corridor: 'hormuz',
    reliabilityScore: 95,
    contractType: 'term',
  },
  {
    id: 's-murban',
    name: 'ADNOC — Murban (Fujairah lifting)',
    country: 'United Arab Emirates',
    grade: 'Murban',
    apiGravity: 40.2,
    sulphurPct: 0.78,
    // Already fully lifted at baseline: the bypass lane has no headroom, which
    // is the single most important structural fact in this network.
    nominalVolumeKbd: 210,
    availabilityPct: 100,
    fobPriceUsdBbl: 85.6,
    corridor: 'pipeline',
    reliabilityScore: 91,
    contractType: 'term',
  },
  {
    id: 's-arab-light-yanbu',
    name: 'Aramco — Arab Light (Red Sea lifting)',
    country: 'Saudi Arabia',
    grade: 'Arab Light',
    apiGravity: 32.8,
    sulphurPct: 1.95,
    nominalVolumeKbd: 170,
    availabilityPct: 85,
    fobPriceUsdBbl: 84.1,
    corridor: 'redSea',
    reliabilityScore: 79,
    contractType: 'spot',
  },
  {
    id: 's-bonny-light',
    name: 'NNPC — Bonny Light',
    country: 'Nigeria',
    grade: 'Bonny Light',
    apiGravity: 35.3,
    sulphurPct: 0.15,
    nominalVolumeKbd: 340,
    availabilityPct: 90,
    fobPriceUsdBbl: 86.3,
    corridor: 'capeOfGoodHope',
    reliabilityScore: 76,
    contractType: 'spot',
  },
  {
    id: 's-wti-midland',
    name: 'US Gulf — WTI Midland',
    country: 'United States',
    grade: 'WTI Midland',
    apiGravity: 41.5,
    sulphurPct: 0.28,
    nominalVolumeKbd: 160,
    availabilityPct: 95,
    fobPriceUsdBbl: 82.7,
    corridor: 'capeOfGoodHope',
    reliabilityScore: 89,
    contractType: 'spot',
  },
];

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

export const routes: Route[] = [
  {
    id: 'r-01',
    originPortId: 'p-basrah',
    destPortId: 'p-sikka',
    corridor: 'hormuz',
    transitDays: 6,
    capacityKbd: 900,
    freightUsdBbl: 2.1,
    warRiskPct: 0.9,
    status: 'open',
    utilisationPct: 46.7,
  },
  {
    id: 'r-02',
    originPortId: 'p-rastanura',
    destPortId: 'p-sikka',
    corridor: 'hormuz',
    transitDays: 7,
    capacityKbd: 750,
    freightUsdBbl: 2.3,
    warRiskPct: 0.9,
    status: 'open',
    utilisationPct: 40.0,
  },
  {
    id: 'r-03',
    originPortId: 'p-rastanura',
    destPortId: 'p-vadinar',
    corridor: 'hormuz',
    transitDays: 7,
    capacityKbd: 520,
    freightUsdBbl: 2.35,
    warRiskPct: 0.9,
    status: 'open',
    utilisationPct: 54.8,
  },
  {
    id: 'r-04',
    originPortId: 'p-fujairah',
    destPortId: 'p-vadinar',
    corridor: 'pipeline',
    transitDays: 7,
    capacityKbd: 300,
    freightUsdBbl: 2.9,
    warRiskPct: 0.4,
    status: 'open',
    utilisationPct: 70.0,
  },
  {
    id: 'r-05',
    originPortId: 'p-yanbu',
    destPortId: 'p-sikka',
    corridor: 'redSea',
    transitDays: 13,
    capacityKbd: 240,
    freightUsdBbl: 4.7,
    warRiskPct: 1.4,
    status: 'constrained',
    utilisationPct: 21.7,
  },
  {
    id: 'r-06',
    originPortId: 'p-bonny',
    destPortId: 'p-vadinar',
    corridor: 'capeOfGoodHope',
    transitDays: 19,
    capacityKbd: 380,
    freightUsdBbl: 6.9,
    warRiskPct: 0.2,
    status: 'open',
    utilisationPct: 32.9,
  },
  {
    id: 'r-07',
    originPortId: 'p-bonny',
    destPortId: 'p-sikka',
    corridor: 'capeOfGoodHope',
    transitDays: 20,
    capacityKbd: 300,
    freightUsdBbl: 7.1,
    warRiskPct: 0.2,
    status: 'open',
    utilisationPct: 25.0,
  },
  {
    id: 'r-08',
    originPortId: 'p-houston',
    destPortId: 'p-sikka',
    corridor: 'capeOfGoodHope',
    transitDays: 41,
    capacityKbd: 250,
    freightUsdBbl: 8.4,
    warRiskPct: 0.2,
    status: 'open',
    utilisationPct: 0,
  },
];

/* ------------------------------------------------------------------ */
/* Facilities                                                          */
/* ------------------------------------------------------------------ */

export const facilities: Facility[] = [
  {
    id: 'f-jam',
    name: 'Jamnagar West Complex',
    location: 'Gujarat, India',
    inboundPortId: 'p-sikka',
    nameplateKbd: 660,
    currentRunKbd: 585,
    minimumRunKbd: 430,
    slateEnvelope: { apiMin: 26, apiMax: 42, sulphurMax: 3.2 },
    unitConstraints: [
      'Coker capacity 118 kbd',
      'Sulphur recovery 1,450 t/d',
      'Crude unit turndown 65%',
    ],
    daysOfCover: 0,
    dtfb: 0,
    criticality: 'critical',
  },
  {
    id: 'f-vad',
    name: 'Vadinar Refinery',
    location: 'Gujarat, India',
    inboundPortId: 'p-vadinar',
    nameplateKbd: 405,
    currentRunKbd: 352,
    minimumRunKbd: 250,
    slateEnvelope: { apiMin: 28, apiMax: 41, sulphurMax: 2.9 },
    unitConstraints: ['Hydrogen plant 62 kNm3/h', 'VGO hydrotreater limit'],
    daysOfCover: 0,
    dtfb: 0,
    criticality: 'high',
  },
  {
    id: 'f-man',
    name: 'Mangalore Complex',
    location: 'Karnataka, India',
    inboundPortId: 'p-sikka',
    nameplateKbd: 300,
    currentRunKbd: 262,
    // Configured for medium sour. Very light crude overloads the overhead and
    // strands conversion capacity — hence a hard apiMax, not just an apiMin.
    minimumRunKbd: 180,
    // The 38° API ceiling is the constraint that bites: it excludes Murban,
    // the one grade that reaches the sea without transiting the corridor.
    slateEnvelope: { apiMin: 27, apiMax: 38, sulphurMax: 3.0 },
    unitConstraints: ['Naphtha overhead limit', 'No coker'],
    daysOfCover: 0,
    dtfb: 0,
    criticality: 'high',
  },
  {
    id: 'f-koc',
    name: 'Kochi Refinery',
    location: 'Kerala, India',
    inboundPortId: 'p-vadinar',
    nameplateKbd: 310,
    currentRunKbd: 268,
    minimumRunKbd: 195,
    slateEnvelope: { apiMin: 30, apiMax: 43, sulphurMax: 2.2 },
    unitConstraints: ['Sulphur block 480 t/d', 'Residue upgrading limited'],
    daysOfCover: 0,
    dtfb: 0,
    criticality: 'standard',
  },
];

/* ------------------------------------------------------------------ */
/* Supply allocations (supplier → route → facility)                    */
/* ------------------------------------------------------------------ */

export const allocations: SupplyAllocation[] = [
  // Jamnagar West Complex — 585 kbd
  { id: 'a-01', supplierId: 's-basrah-med', routeId: 'r-01', facilityId: 'f-jam', volumeKbd: 300 },
  { id: 'a-02', supplierId: 's-arab-medium', routeId: 'r-02', facilityId: 'f-jam', volumeKbd: 210 },
  { id: 'a-03', supplierId: 's-bonny-light', routeId: 'r-07', facilityId: 'f-jam', volumeKbd: 75 },

  // Mangalore Complex — 262 kbd
  { id: 'a-04', supplierId: 's-basrah-med', routeId: 'r-01', facilityId: 'f-man', volumeKbd: 120 },
  { id: 'a-05', supplierId: 's-arab-medium', routeId: 'r-02', facilityId: 'f-man', volumeKbd: 90 },
  { id: 'a-06', supplierId: 's-arab-light-yanbu', routeId: 'r-05', facilityId: 'f-man', volumeKbd: 52 },

  // Vadinar Refinery — 352 kbd
  { id: 'a-07', supplierId: 's-arab-light', routeId: 'r-03', facilityId: 'f-vad', volumeKbd: 200 },
  { id: 'a-08', supplierId: 's-murban', routeId: 'r-04', facilityId: 'f-vad', volumeKbd: 110 },
  { id: 'a-09', supplierId: 's-bonny-light', routeId: 'r-06', facilityId: 'f-vad', volumeKbd: 42 },

  // Kochi Refinery — 268 kbd
  { id: 'a-10', supplierId: 's-arab-light', routeId: 'r-03', facilityId: 'f-koc', volumeKbd: 85 },
  { id: 'a-11', supplierId: 's-murban', routeId: 'r-04', facilityId: 'f-koc', volumeKbd: 100 },
  { id: 'a-12', supplierId: 's-bonny-light', routeId: 'r-06', facilityId: 'f-koc', volumeKbd: 83 },
];

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

export const storageHubs: StorageHub[] = [
  {
    id: 'st-jam-crude',
    name: 'Jamnagar Crude Tank Farm',
    facilityId: 'f-jam',
    capacityKbbl: 36000,
    currentKbbl: 30400,
    minOperatingKbbl: 7000,
    strategicReserveKbbl: 4200,
    gradesHeld: ['s-basrah-med', 's-arab-medium', 's-bonny-light'],
    },
  {
    id: 'st-jam-strategic',
    name: 'Sikka Strategic Reserve Cavern',
    facilityId: 'f-jam',
    capacityKbbl: 9000,
    currentKbbl: 6800,
    minOperatingKbbl: 400,
    // Withheld in full: unusable unless a releaseInventory action is approved.
    strategicReserveKbbl: 6400,
    gradesHeld: ['s-basrah-med', 's-arab-light'],
  },
  {
    id: 'st-vad-crude',
    name: 'Vadinar Crude Tank Farm',
    facilityId: 'f-vad',
    capacityKbbl: 21000,
    currentKbbl: 17300,
    minOperatingKbbl: 4200,
    strategicReserveKbbl: 2600,
    gradesHeld: ['s-arab-light', 's-murban', 's-bonny-light'],
  },
  {
    id: 'st-man-crude',
    name: 'Mangalore Crude Tank Farm',
    facilityId: 'f-man',
    capacityKbbl: 16000,
    currentKbbl: 14500,
    minOperatingKbbl: 2900,
    strategicReserveKbbl: 1500,
    gradesHeld: ['s-basrah-med', 's-arab-medium', 's-arab-light-yanbu'],
  },
  {
    id: 'st-koc-crude',
    name: 'Kochi Crude Tank Farm',
    facilityId: 'f-koc',
    capacityKbbl: 13500,
    currentKbbl: 11700,
    minOperatingKbbl: 3100,
    strategicReserveKbbl: 1600,
    gradesHeld: ['s-arab-light', 's-murban', 's-bonny-light'],
  },
];

/* ------------------------------------------------------------------ */
/* Vessels in passage                                                  */
/* ------------------------------------------------------------------ */

export const vessels: Vessel[] = [
  {
    id: 'v-01',
    name: 'Aurora Star',
    class: 'VLCC',
    capacityKbbl: 2000,
    cargoGradeId: 's-basrah-med',
    originPortId: 'p-basrah',
    destPortId: 'p-sikka',
    etaBaseline: 3,
    etaCurrent: 5,
    positionPct: 62,
    status: 'laden',
    charterCostUsdDay: 78000,
  },
  {
    id: 'v-02',
    name: 'Coral Meridian',
    class: 'VLCC',
    capacityKbbl: 2000,
    cargoGradeId: 's-arab-medium',
    originPortId: 'p-rastanura',
    destPortId: 'p-sikka',
    etaBaseline: 4,
    etaCurrent: 7,
    positionPct: 48,
    status: 'held',
    charterCostUsdDay: 81000,
  },
  {
    id: 'v-03',
    name: 'Gulf Sentinel',
    class: 'Suezmax',
    capacityKbbl: 1000,
    cargoGradeId: 's-arab-light',
    originPortId: 'p-rastanura',
    destPortId: 'p-vadinar',
    etaBaseline: 5,
    etaCurrent: 9,
    positionPct: 35,
    status: 'held',
    charterCostUsdDay: 54000,
  },
  {
    id: 'v-04',
    name: 'Hadramaut',
    class: 'VLCC',
    capacityKbbl: 2000,
    cargoGradeId: 's-murban',
    originPortId: 'p-fujairah',
    destPortId: 'p-vadinar',
    etaBaseline: 6,
    etaCurrent: 6,
    positionPct: 21,
    status: 'laden',
    charterCostUsdDay: 76000,
  },
  {
    id: 'v-05',
    name: 'Kalinga Spirit',
    class: 'VLCC',
    capacityKbbl: 2000,
    cargoGradeId: 's-bonny-light',
    originPortId: 'p-bonny',
    destPortId: 'p-vadinar',
    etaBaseline: 12,
    etaCurrent: 13,
    positionPct: 34,
    status: 'laden',
    charterCostUsdDay: 72000,
  },
  {
    id: 'v-06',
    name: 'Atlantic Ridge',
    class: 'Suezmax',
    capacityKbbl: 1000,
    cargoGradeId: 's-bonny-light',
    originPortId: 'p-bonny',
    destPortId: 'p-sikka',
    etaBaseline: 17,
    etaCurrent: 18,
    positionPct: 12,
    status: 'laden',
    charterCostUsdDay: 51000,
  },
  {
    id: 'v-07',
    name: 'Red Sea Pioneer',
    class: 'Suezmax',
    capacityKbbl: 1000,
    cargoGradeId: 's-arab-light-yanbu',
    originPortId: 'p-yanbu',
    destPortId: 'p-sikka',
    etaBaseline: 9,
    etaCurrent: 12,
    positionPct: 26,
    status: 'diverted',
    charterCostUsdDay: 58000,
  },
  {
    id: 'v-08',
    name: 'Salalah Trader',
    class: 'Aframax',
    capacityKbbl: 700,
    cargoGradeId: 's-murban',
    originPortId: 'p-fujairah',
    destPortId: 'p-vadinar',
    etaBaseline: 7,
    etaCurrent: 8,
    positionPct: 9,
    status: 'laden',
    charterCostUsdDay: 42000,
  },
  {
    id: 'v-09',
    name: 'Northern Pearl',
    class: 'VLCC',
    capacityKbbl: 2000,
    cargoGradeId: 's-basrah-med',
    originPortId: 'p-basrah',
    destPortId: 'p-sikka',
    etaBaseline: 2,
    etaCurrent: 2,
    positionPct: 88,
    status: 'laden',
    charterCostUsdDay: 79000,
  },
  {
    id: 'v-10',
    name: 'Bay Endeavour',
    class: 'Aframax',
    capacityKbbl: 700,
    cargoGradeId: 's-arab-medium',
    originPortId: 'p-rastanura',
    destPortId: 'p-sikka',
    etaBaseline: 6,
    etaCurrent: 11,
    positionPct: 18,
    status: 'ballast',
    charterCostUsdDay: 44000,
  },
];

/* ------------------------------------------------------------------ */
/* Demand contracts                                                    */
/* ------------------------------------------------------------------ */

export const demandContracts: DemandContract[] = [
  {
    id: 'd-01',
    facilityId: 'f-jam',
    customerSegment: 'Export gasoil — term offtake',
    volumeKbd: 240,
    priority: 1,
    penaltyUsdDay: 1450000,
    contractEnd: '2027-03-31',
  },
  {
    id: 'd-02',
    facilityId: 'f-jam',
    customerSegment: 'Domestic retail network',
    volumeKbd: 190,
    priority: 1,
    penaltyUsdDay: 980000,
    contractEnd: '2027-12-31',
  },
  {
    id: 'd-03',
    facilityId: 'f-jam',
    customerSegment: 'Spot naphtha — petrochemical',
    volumeKbd: 95,
    priority: 3,
    penaltyUsdDay: 180000,
    contractEnd: '2026-11-30',
  },
  {
    id: 'd-04',
    facilityId: 'f-vad',
    customerSegment: 'Domestic distillate',
    volumeKbd: 205,
    priority: 1,
    penaltyUsdDay: 860000,
    contractEnd: '2027-06-30',
  },
  {
    id: 'd-05',
    facilityId: 'f-man',
    customerSegment: 'Regional fuel distribution',
    volumeKbd: 168,
    priority: 2,
    penaltyUsdDay: 520000,
    contractEnd: '2027-01-31',
  },
  {
    id: 'd-06',
    facilityId: 'f-koc',
    customerSegment: 'Bunker & industrial fuel',
    volumeKbd: 120,
    priority: 3,
    penaltyUsdDay: 210000,
    contractEnd: '2026-12-31',
  },
];

/* ------------------------------------------------------------------ */
/* Scenarios                                                           */
/* ------------------------------------------------------------------ */

/**
 * Modifier defaults are the architecture's illustrative disruption baseline.
 * The 90-day case is marked baseline: it is the state the product opens in.
 */
export const scenarios: Scenario[] = [
  {
    id: 'sc-30',
    label: '30-day corridor closure',
    durationDays: 30,
    freightIndex: 185,
    warRiskPct: 0.9,
    altSupplierAvailPct: 60,
    demandDeltaPct: 4,
    isBaseline: false,
  },
  {
    id: 'sc-60',
    label: '60-day corridor closure',
    durationDays: 60,
    freightIndex: 185,
    warRiskPct: 0.9,
    altSupplierAvailPct: 60,
    demandDeltaPct: 4,
    isBaseline: false,
  },
  {
    id: 'sc-90',
    label: '90-day corridor closure',
    durationDays: 90,
    freightIndex: 185,
    warRiskPct: 0.9,
    altSupplierAvailPct: 60,
    demandDeltaPct: 4,
    isBaseline: true,
  },
  {
    id: 'sc-180',
    label: '180-day corridor closure',
    durationDays: 180,
    freightIndex: 210,
    warRiskPct: 1.3,
    altSupplierAvailPct: 45,
    demandDeltaPct: 4,
    isBaseline: false,
  },
];

/**
 * Pre-disruption reference. Not shown as a user-selectable scenario — it exists
 * so that "incremental cost" means something specific: the delta against the
 * world in which the corridor never closed.
 */
export const referenceScenario: Scenario = {
  id: 'sc-reference',
  label: 'Pre-disruption reference',
  durationDays: 0,
  freightIndex: 100,
  warRiskPct: 0.1,
  altSupplierAvailPct: 100,
  demandDeltaPct: 0,
  isBaseline: false,
};

/* ------------------------------------------------------------------ */
/* Alerts                                                              */
/* ------------------------------------------------------------------ */

export const alerts: Alert[] = [
  {
    id: 'al-01',
    severity: 'critical',
    type: 'Inventory depletion',
    entityRef: 'f-jam',
    message: 'Crude cover trending below minimum operating level',
    timeToImpactDays: 0,
    linkedScenarioId: 'sc-90',
    timestamp: '2026-08-15T04:10:00Z',
  },
  {
    id: 'al-02',
    severity: 'critical',
    type: 'Corridor status',
    entityRef: 'r-01',
    message: 'Hormuz transits suspended — Basrah lane arrivals ceasing after cargoes at sea',
    timeToImpactDays: 6,
    linkedScenarioId: 'sc-90',
    timestamp: '2026-08-15T02:35:00Z',
  },
  {
    id: 'al-03',
    severity: 'high',
    type: 'Bypass capacity',
    entityRef: 'r-04',
    message: 'Fujairah bypass lane at 70% utilisation; term lifting already at contract ceiling',
    timeToImpactDays: 7,
    linkedScenarioId: 'sc-90',
    timestamp: '2026-08-14T19:02:00Z',
  },
  {
    id: 'al-04',
    severity: 'high',
    type: 'Slate constraint',
    entityRef: 'f-man',
    message: 'Substitution options for Mangalore constrained by 38° API envelope ceiling',
    timeToImpactDays: 0,
    linkedScenarioId: 'sc-90',
    timestamp: '2026-08-14T16:48:00Z',
  },
  {
    id: 'al-05',
    severity: 'medium',
    type: 'Structural dependency',
    entityRef: 'p-vadinar',
    message: 'Single-point mooring carries all Vadinar and Kochi discharge volume',
    timeToImpactDays: 0,
    timestamp: '2026-08-13T11:20:00Z',
  },
];

/* ------------------------------------------------------------------ */
/* Strategy templates                                                  */
/* ------------------------------------------------------------------ */

/**
 * Narrative is authored. Days gained, cost, rank and confidence are NOT — the
 * solver computes them by applying these actions and re-simulating.
 */
export const strategyTemplates: StrategyTemplate[] = [
  {
    id: 'str-reroute',
    strategyName: 'In-Transit Reroute',
    reasoning:
      'Two laden cargoes are held short of the corridor. Redirecting them to the ' +
      'exposed facility converts vessels already paid for into immediate cover, ' +
      'without committing to a new supply programme.',
    tradeOff:
      'Buys days at the front of the curve only. Does nothing about the arrival ' +
      'hole that opens once cargoes at sea have discharged.',
    assumptions: [
      'Held cargoes can be redirected within charterparty terms',
      'Discharge slots available at Sikka within congestion allowance',
    ],
    alternativesConsidered: ['Hold position and await corridor reopening'],
    actions: [
      {
        id: 'ac-rr-01',
        type: 'reroute',
        targetEntityId: 'v-02',
        facilityId: 'f-jam',
        description: 'Redirect Coral Meridian (Arab Medium) to Sikka for Jamnagar',
        volumeKbbl: 2000,
        costUsd: 1850000,
        leadTimeDays: 7,
        isReversible: true,
      },
      {
        id: 'ac-rr-02',
        type: 'reroute',
        targetEntityId: 'v-10',
        facilityId: 'f-man',
        description: 'Redirect Bay Endeavour (Arab Medium) to Sikka for Mangalore',
        volumeKbbl: 700,
        costUsd: 640000,
        leadTimeDays: 11,
        isReversible: true,
      },
    ],
  },
  {
    id: 'str-substitute',
    strategyName: 'Atlantic Substitution',
    reasoning:
      'Replaces lost Gulf volume with Atlantic Basin barrels that never touch the ' +
      'corridor. Structurally sound and sustainable for the full closure, but the ' +
      'voyage is three times longer than the volume it replaces.',
    tradeOff:
      'Opens the full transit gap before the first substituted cargo lands. ' +
      'Sweet Atlantic crude also yields differently on a sour-configured plant.',
    assumptions: [
      'Atlantic spot availability holds at the modelled level',
      'Cape routing adds no further weather delay',
    ],
    alternativesConsidered: ['Red Sea lifting only', 'Await corridor reopening'],
    actions: [
      {
        id: 'ac-sb-01',
        type: 'substitute',
        targetEntityId: 's-bonny-light',
        facilityId: 'f-jam',
        description: 'Activate incremental Bonny Light programme via Cape routing',
        volumeKbbl: 8400,
        costUsd: 41200000,
        leadTimeDays: 20,
        isReversible: false,
        sustainedOverDays: 70,
      },
      {
        id: 'ac-sb-02',
        type: 'substitute',
        targetEntityId: 's-wti-midland',
        facilityId: 'f-jam',
        description: 'Open US Gulf WTI Midland lifting programme',
        volumeKbbl: 5600,
        costUsd: 29800000,
        leadTimeDays: 41,
        isReversible: false,
        sustainedOverDays: 70,
      },
    ],
  },
  {
    id: 'str-inventory',
    strategyName: 'Strategic Inventory Release',
    reasoning:
      'Releases withheld reserve into working inventory. The fastest lever ' +
      'available — it acts within days rather than weeks — and the only one that ' +
      'can act inside the transit gap at all.',
    tradeOff:
      'Consumes the buffer that protects against a second disruption, and does ' +
      'not add a single incremental barrel to the network.',
    assumptions: [
      'Reserve release approved at group level',
      'Tank heel and pumpability limits respected',
    ],
    alternativesConsidered: ['Run cut in place of release'],
    actions: [
      {
        id: 'ac-in-01',
        type: 'releaseInventory',
        targetEntityId: 'st-jam-strategic',
        facilityId: 'f-jam',
        description: 'Release Sikka strategic cavern into Jamnagar working stock',
        volumeKbbl: 6400,
        costUsd: 2100000,
        leadTimeDays: 2,
        isReversible: true,
      },
      {
        id: 'ac-in-02',
        type: 'releaseInventory',
        targetEntityId: 'st-vad-crude',
        facilityId: 'f-vad',
        description: 'Release Vadinar reserve tankage into working stock',
        volumeKbbl: 2600,
        costUsd: 780000,
        leadTimeDays: 2,
        isReversible: true,
      },
    ],
  },
  {
    id: 'str-hybrid',
    strategyName: 'Hybrid Diversification',
    reasoning:
      'Sequences the levers rather than choosing between them: reserve release ' +
      'holds the plant up through the transit gap while the Atlantic programme is ' +
      'in passage, and the redirected cargo covers the handover between them. ' +
      'Neither lever survives the closure alone; the sequence is what works.',
    tradeOff:
      'Commits both the reserve and a spot programme at once, reducing headroom ' +
      'against a second disruption while the closure is still open-ended.',
    assumptions: [
      'Reserve release approved at group level',
      'Atlantic spot availability holds at the modelled level',
      'Held cargo redirect permitted under charterparty',
      'No escalation on the Red Sea corridor',
    ],
    alternativesConsidered: [
      'Atlantic Substitution alone',
      'Strategic Inventory Release alone',
      'Demand Prioritisation alone',
    ],
    actions: [
      {
        id: 'ac-hy-01',
        type: 'reroute',
        targetEntityId: 'v-02',
        facilityId: 'f-jam',
        description: 'Redirect Coral Meridian (Arab Medium) to Sikka for Jamnagar',
        volumeKbbl: 2000,
        costUsd: 1850000,
        leadTimeDays: 7,
        isReversible: true,
      },
      {
        id: 'ac-hy-02',
        type: 'substitute',
        targetEntityId: 's-bonny-light',
        facilityId: 'f-jam',
        description: 'Activate incremental Bonny Light programme via Cape routing',
        volumeKbbl: 8400,
        costUsd: 41200000,
        leadTimeDays: 20,
        isReversible: false,
        sustainedOverDays: 70,
      },
      {
        id: 'ac-hy-03',
        type: 'releaseInventory',
        targetEntityId: 'st-jam-strategic',
        facilityId: 'f-jam',
        description: 'Release Sikka strategic cavern into Jamnagar working stock',
        volumeKbbl: 6400,
        costUsd: 2100000,
        leadTimeDays: 2,
        isReversible: true,
      },
      {
        id: 'ac-hy-04',
        type: 'substitute',
        targetEntityId: 's-arab-light-yanbu',
        facilityId: 'f-man',
        description: 'Shift Arab Light lifting to Yanbu for Mangalore',
        volumeKbbl: 3600,
        costUsd: 16100000,
        leadTimeDays: 13,
        isReversible: true,
        sustainedOverDays: 60,
      },
    ],
  },
  {
    id: 'str-demand',
    strategyName: 'Demand Prioritisation',
    reasoning:
      'Sheds the lowest-priority offtake so that crude runs can fall without ' +
      'breaching the obligations that carry the largest penalties. Cheap and ' +
      'immediate, because it buys time by needing less rather than getting more.',
    tradeOff:
      'Surrenders margin and customer position. Extends the runway but leaves the ' +
      'plant structurally short if the closure runs long.',
    assumptions: [
      'Priority-3 offtake can be curtailed without contractual breach',
      'Customers accept force-majeure notification',
    ],
    alternativesConsidered: ['Uniform run cut across all products'],
    actions: [
      {
        id: 'ac-dm-01',
        type: 'prioritiseDemand',
        targetEntityId: 'd-03',
        facilityId: 'f-jam',
        description: 'Curtail spot naphtha offtake at Jamnagar',
        volumeKbbl: 0,
        costUsd: 5400000,
        leadTimeDays: 3,
        isReversible: true,
        demandReductionKbd: 95,
      },
      {
        id: 'ac-dm-02',
        type: 'prioritiseDemand',
        targetEntityId: 'd-06',
        facilityId: 'f-koc',
        description: 'Curtail bunker and industrial fuel offtake at Kochi',
        volumeKbbl: 0,
        costUsd: 1900000,
        leadTimeDays: 3,
        isReversible: true,
        demandReductionKbd: 40,
      },
    ],
  },
  {
    id: 'str-bypass',
    strategyName: 'Bypass Maximisation',
    reasoning:
      'Pushes every available barrel through the Fujairah pipeline lane, which ' +
      'reaches the sea outside the corridor. Short voyage, low war-risk exposure — ' +
      'on paper the ideal answer to a closure.',
    tradeOff:
      'The lane is already close to its ceiling and the grade it carries is very ' +
      'light. Capacity, not routing, is the binding limit here.',
    assumptions: [
      'Pipeline throughput sustained at nameplate',
      'Incremental Murban lifting obtainable above term volume',
    ],
    alternativesConsidered: ['Red Sea lifting via Yanbu'],
    actions: [
      {
        id: 'ac-bp-01',
        type: 'substitute',
        targetEntityId: 's-murban',
        facilityId: 'f-man',
        description: 'Direct incremental Murban lifting to Mangalore',
        volumeKbbl: 4200,
        costUsd: 24600000,
        leadTimeDays: 7,
        isReversible: false,
        sustainedOverDays: 60,
      },
      {
        id: 'ac-bp-02',
        type: 'charter',
        targetEntityId: 'r-04',
        facilityId: 'f-vad',
        description: 'Charter additional Aframax tonnage on the Fujairah lane',
        volumeKbbl: 2100,
        costUsd: 7300000,
        leadTimeDays: 9,
        isReversible: true,
        sustainedOverDays: 45,
      },
    ],
  },
  {
    id: 'str-redsea',
    strategyName: 'Red Sea Lifting Shift',
    reasoning:
      'Moves Saudi liftings from Gulf loading to Yanbu on the Red Sea, reaching ' +
      'the same barrels through a corridor the closure does not touch.',
    tradeOff:
      'Thirteen-day voyage against six, a constrained lane, and a corridor ' +
      'carrying its own elevated war-risk premium.',
    assumptions: [
      'Yanbu lifting slots obtainable at short notice',
      'Red Sea transit remains navigable',
    ],
    alternativesConsidered: ['Atlantic substitution', 'Bypass maximisation'],
    actions: [
      {
        id: 'ac-rs-01',
        type: 'substitute',
        targetEntityId: 's-arab-light-yanbu',
        facilityId: 'f-jam',
        description: 'Shift Arab Light lifting to Yanbu for Jamnagar',
        volumeKbbl: 5900,
        costUsd: 26400000,
        leadTimeDays: 13,
        isReversible: true,
        sustainedOverDays: 60,
      },
    ],
  },
  {
    id: 'str-full',
    strategyName: 'Full-Spectrum Continuity',
    reasoning:
      'Every admissible lever at once: reroute, substitute, release and shed. ' +
      'Maximum continuity purchased at maximum cost and minimum reversibility.',
    tradeOff:
      'Expensive, and largely irreversible. Commits the reserve, the spot ' +
      'programme and the customer position simultaneously.',
    assumptions: [
      'All levers approved concurrently at group level',
      'Atlantic and Red Sea availability hold together',
    ],
    alternativesConsidered: ['Hybrid Diversification', 'Atlantic Substitution'],
    actions: [
      {
        id: 'ac-fl-01',
        type: 'reroute',
        targetEntityId: 'v-02',
        facilityId: 'f-jam',
        description: 'Redirect Coral Meridian (Arab Medium) to Sikka for Jamnagar',
        volumeKbbl: 2000,
        costUsd: 1850000,
        leadTimeDays: 7,
        isReversible: true,
      },
      {
        id: 'ac-fl-02',
        type: 'substitute',
        targetEntityId: 's-bonny-light',
        facilityId: 'f-jam',
        description: 'Activate incremental Bonny Light programme via Cape routing',
        volumeKbbl: 8400,
        costUsd: 41200000,
        leadTimeDays: 20,
        isReversible: false,
        sustainedOverDays: 70,
      },
      {
        id: 'ac-fl-03',
        type: 'releaseInventory',
        targetEntityId: 'st-jam-strategic',
        facilityId: 'f-jam',
        description: 'Release Sikka strategic cavern into Jamnagar working stock',
        volumeKbbl: 6400,
        costUsd: 2100000,
        leadTimeDays: 2,
        isReversible: true,
      },
      {
        id: 'ac-fl-04',
        type: 'prioritiseDemand',
        targetEntityId: 'd-03',
        facilityId: 'f-jam',
        description: 'Curtail spot naphtha offtake at Jamnagar',
        volumeKbbl: 0,
        costUsd: 5400000,
        leadTimeDays: 3,
        isReversible: true,
        demandReductionKbd: 95,
      },
      {
        id: 'ac-fl-05',
        type: 'substitute',
        targetEntityId: 's-arab-light-yanbu',
        facilityId: 'f-man',
        description: 'Shift Arab Light lifting to Yanbu for Mangalore',
        volumeKbbl: 3600,
        costUsd: 16100000,
        leadTimeDays: 13,
        isReversible: true,
        sustainedOverDays: 60,
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Seeded decision ledger                                              */
/* ------------------------------------------------------------------ */

const snapshot = (id: string): Scenario =>
  scenarios.find((s) => s.id === id) ?? scenarios[2];

export const ledger: LedgerEntry[] = [
  {
    id: 'lg-01',
    timestamp: '2026-08-03T09:15:00Z',
    scenarioSnapshot: snapshot('sc-30'),
    recommendationId: 'str-inventory',
    decision: 'approved',
    approver: 'P. Raghavan — Crude Supply & Continuity',
    rationale:
      'Corridor status unclear. Release buys decision time at low commitment while we wait for clarity.',
    frozenAssumptions: ['Freight index 142', 'Alt-supplier availability 80%'],
    projectedDtfb: 41,
    realisedDtfb: 39,
  },
  {
    id: 'lg-02',
    timestamp: '2026-08-05T14:40:00Z',
    scenarioSnapshot: snapshot('sc-30'),
    recommendationId: 'str-reroute',
    decision: 'approved',
    approver: 'P. Raghavan — Crude Supply & Continuity',
    rationale: 'Two cargoes held short of the strait. Redirecting costs little and is fully reversible.',
    frozenAssumptions: ['Freight index 150', 'Two cargoes redirectable'],
    projectedDtfb: 44,
    realisedDtfb: 43,
  },
  {
    id: 'lg-03',
    timestamp: '2026-08-07T11:05:00Z',
    scenarioSnapshot: snapshot('sc-60'),
    recommendationId: 'str-bypass',
    decision: 'rejected',
    approver: 'A. Menon — VP Supply Chain',
    rationale:
      'Bypass lane is already near its ceiling and the incremental grade sits outside the Mangalore envelope. The days gained are not real.',
    frozenAssumptions: ['Pipeline at 70% utilisation', 'Murban term volume fully lifted'],
    projectedDtfb: 36,
    realisedDtfb: null,
  },
  {
    id: 'lg-04',
    timestamp: '2026-08-08T16:22:00Z',
    scenarioSnapshot: snapshot('sc-60'),
    recommendationId: 'str-substitute',
    decision: 'amended',
    approver: 'P. Raghavan — Crude Supply & Continuity',
    rationale:
      'Approved the Bonny programme, dropped the US Gulf leg. A 41-day voyage lands after the window it is meant to cover.',
    frozenAssumptions: ['Atlantic availability 65%', 'Cape routing, no weather allowance'],
    projectedDtfb: 38,
    realisedDtfb: 37,
  },
  {
    id: 'lg-05',
    timestamp: '2026-08-10T08:50:00Z',
    scenarioSnapshot: snapshot('sc-60'),
    recommendationId: 'str-demand',
    decision: 'approved',
    approver: 'A. Menon — VP Supply Chain',
    rationale: 'Priority-3 naphtha shed ahead of any run cut that would touch term obligations.',
    frozenAssumptions: ['Force majeure notification accepted', 'Demand delta +4%'],
    projectedDtfb: 40,
    realisedDtfb: 40,
  },
  {
    id: 'lg-06',
    timestamp: '2026-08-12T13:30:00Z',
    scenarioSnapshot: snapshot('sc-90'),
    recommendationId: 'str-redsea',
    decision: 'rejected',
    approver: 'A. Menon — VP Supply Chain',
    rationale:
      'Red Sea premium and lane constraint make this worse than the Atlantic option it was meant to beat.',
    frozenAssumptions: ['Red Sea war-risk 1.4%', 'Lane constrained'],
    projectedDtfb: 31,
    realisedDtfb: null,
  },
  {
    id: 'lg-07',
    timestamp: '2026-08-13T10:12:00Z',
    scenarioSnapshot: snapshot('sc-90'),
    recommendationId: 'str-hybrid',
    decision: 'amended',
    approver: 'P. Raghavan — Crude Supply & Continuity',
    rationale:
      'Held the reserve release back by four days pending group approval; the rest committed as recommended.',
    frozenAssumptions: ['Freight index 178', 'Alt-supplier availability 65%'],
    projectedDtfb: 52,
    realisedDtfb: 50,
  },
  {
    id: 'lg-08',
    timestamp: '2026-08-14T17:45:00Z',
    scenarioSnapshot: snapshot('sc-90'),
    recommendationId: 'str-full',
    decision: 'rejected',
    approver: 'A. Menon — VP Supply Chain',
    rationale:
      'Cost per day gained is roughly double the hybrid case and almost none of it is reversible. Not while the closure is still open-ended.',
    frozenAssumptions: ['Freight index 185', 'All levers concurrently approved'],
    projectedDtfb: 61,
    realisedDtfb: null,
  },
];

/* ------------------------------------------------------------------ */
/* The network                                                         */
/* ------------------------------------------------------------------ */

export const network: Network = {
  suppliers,
  routes,
  vessels,
  ports,
  storageHubs,
  facilities,
  allocations,
  demandContracts,
  alerts,
  scenarios,
  strategyTemplates,
  ledger,
};

export const baselineScenario: Scenario =
  scenarios.find((s) => s.isBaseline) ?? scenarios[2];

export default network;
