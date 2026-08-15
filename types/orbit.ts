/**
 * ORBIT — domain types.
 *
 * These types are the shared vocabulary for the entire product. Every screen
 * built in later stages consumes `SolvedState`, never raw numbers of its own.
 *
 * UNITS (used consistently everywhere):
 *   kbd   = thousand barrels per day (flow)
 *   kbbl  = thousand barrels (stock)
 *   Usd   = United States dollars, absolute
 *   Pct   = percentage points, 0–100 (not 0–1)
 *   Days  = whole days, relative to "day 0" = the moment the scenario is solved
 *
 * Because 1 kbd sustained for 1 day == 1 kbbl, flow and stock compose directly.
 */

/* ------------------------------------------------------------------ */
/* Enumerations                                                        */
/* ------------------------------------------------------------------ */

export type Corridor =
  | 'hormuz'
  | 'redSea'
  | 'capeOfGoodHope'
  | 'suez'
  | 'pipeline';

export type RouteStatus = 'open' | 'constrained' | 'closed';

export type VesselClass = 'VLCC' | 'Suezmax' | 'Aframax';

export type VesselStatus = 'laden' | 'ballast' | 'diverted' | 'held';

export type ContractType = 'term' | 'spot';

export type DemandPriority = 1 | 2 | 3;

export type Criticality = 'critical' | 'high' | 'standard';

export type AlertSeverity = 'critical' | 'high' | 'medium';

export type ActionType =
  | 'reroute'
  | 'substitute'
  | 'releaseInventory'
  | 'deferCargo'
  | 'prioritiseDemand'
  | 'charter';

export type DecisionOutcome = 'approved' | 'amended' | 'rejected';

export type ConfidenceLabel = 'HIGH' | 'MODERATE' | 'LOW';

export type Reversibility = 'reversible' | 'partial' | 'irreversible';

/* ------------------------------------------------------------------ */
/* Network entities                                                    */
/* ------------------------------------------------------------------ */

export interface SlateEnvelope {
  /** Minimum acceptable API gravity (degrees). */
  apiMin: number;
  /** Maximum acceptable API gravity (degrees). Very light crude is as much a
   *  problem as very heavy crude for a configured refinery. */
  apiMax: number;
  /** Maximum acceptable sulphur content (weight %). */
  sulphurMax: number;
}

export interface Supplier {
  id: string;
  name: string;
  country: string;
  /** Crude grade marketed by this supplier, e.g. "Basrah Medium". */
  grade: string;
  apiGravity: number;
  sulphurPct: number;
  /** Nominal liftable volume available to this buyer, kbd. */
  nominalVolumeKbd: number;
  /** Share of nominal currently obtainable, 0–100. */
  availabilityPct: number;
  fobPriceUsdBbl: number;
  corridor: Corridor;
  /** 0–100 qualitative delivery reliability. */
  reliabilityScore: number;
  contractType: ContractType;
}

export interface Route {
  id: string;
  originPortId: string;
  destPortId: string;
  corridor: Corridor;
  transitDays: number;
  capacityKbd: number;
  freightUsdBbl: number;
  /** War-risk insurance premium as % of cargo value. */
  warRiskPct: number;
  status: RouteStatus;
  utilisationPct: number;
}

export interface Vessel {
  id: string;
  name: string;
  class: VesselClass;
  capacityKbbl: number;
  /** References Supplier.id — the grade in the tanks. */
  cargoGradeId: string;
  originPortId: string;
  destPortId: string;
  /** Days from day 0, as planned before the disruption. */
  etaBaseline: number;
  /** Days from day 0, as currently expected. */
  etaCurrent: number;
  /** Voyage completion, 0–100. */
  positionPct: number;
  status: VesselStatus;
  charterCostUsdDay: number;
}

export interface Port {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  throughputKbd: number;
  berths: number;
  draftM: number;
  congestionDays: number;
  corridor: Corridor;
  isSingleBerth: boolean;
}

export interface StorageHub {
  id: string;
  name: string;
  facilityId: string;
  capacityKbbl: number;
  currentKbbl: number;
  /** Tank heel / minimum operating level — unusable working volume. */
  minOperatingKbbl: number;
  /** Withheld reserve. Only becomes usable via a releaseInventory action. */
  strategicReserveKbbl: number;
  /** Supplier ids whose grades are held here. */
  gradesHeld: string[];
}

export interface Facility {
  id: string;
  name: string;
  location: string;
  /** Port of discharge serving this facility. */
  inboundPortId: string;
  nameplateKbd: number;
  currentRunKbd: number;
  /** Minimum sustainable throughput. Below this, units begin shutting down. */
  minimumRunKbd: number;
  slateEnvelope: SlateEnvelope;
  unitConstraints: string[];
  /** Authored reference value only. The solver computes the live figure. */
  daysOfCover: number;
  /** Authored reference value only. The solver computes the live figure. */
  dtfb: number;
  criticality: Criticality;
}

/**
 * EXTENSION beyond the Stage 1 field list, and a necessary one: without an
 * explicit supplier→route→facility link the solver would have to guess which
 * barrels serve which plant. This edge makes the graph solvable and auditable.
 */
export interface SupplyAllocation {
  id: string;
  supplierId: string;
  routeId: string;
  facilityId: string;
  /** Baseline contracted delivery rate on this lane, kbd. */
  volumeKbd: number;
}

export interface DemandContract {
  id: string;
  facilityId: string;
  customerSegment: string;
  volumeKbd: number;
  priority: DemandPriority;
  penaltyUsdDay: number;
  contractEnd: string;
}

export interface Alert {
  id: string;
  severity: AlertSeverity;
  type: string;
  /** Id of the entity this alert concerns. */
  entityRef: string;
  message: string;
  /** Authored fallback. Recomputed by the solver where the ref is a facility. */
  timeToImpactDays: number;
  linkedScenarioId?: string;
  linkedRecommendationId?: string;
  timestamp: string;
}

export interface Scenario {
  id: string;
  label: string;
  /** Sustained corridor unavailability, days. 0 = no disruption. */
  durationDays: number;
  /** Freight rate index, 100 = pre-disruption reference. */
  freightIndex: number;
  /** War-risk premium, % of cargo value. */
  warRiskPct: number;
  /** Share of alternate-supplier headroom actually obtainable, 0–100. */
  altSupplierAvailPct: number;
  /** Product offtake change vs plan, percentage points. */
  demandDeltaPct: number;
  isBaseline: boolean;
}

/* ------------------------------------------------------------------ */
/* Strategies, actions, recommendations                                */
/* ------------------------------------------------------------------ */

export interface Action {
  id: string;
  type: ActionType;
  /** Entity acted upon: vessel, supplier or storage hub id. */
  targetEntityId: string;
  /** Facility that receives the benefit. */
  facilityId: string;
  description: string;
  /** Total incremental volume this action moves, kbbl. */
  volumeKbbl: number;
  costUsd: number;
  leadTimeDays: number;
  isReversible: boolean;
  /**
   * If set, `volumeKbbl` is delivered evenly across this many days starting at
   * `leadTimeDays` (a supply programme). If unset, it lands as a single parcel.
   */
  sustainedOverDays?: number;
  /** For prioritiseDemand: run-rate relief, kbd. */
  demandReductionKbd?: number;
}

/**
 * Authored strategy template. Narrative text is authored; every number attached
 * to it is computed by the solver.
 */
export interface StrategyTemplate {
  id: string;
  strategyName: string;
  actions: Action[];
  reasoning: string;
  tradeOff: string;
  assumptions: string[];
  alternativesConsidered: string[];
}

export interface SlateCheck {
  supplierId: string;
  facilityId: string;
  compatible: boolean;
  reason: string;
}

export interface ActionResult {
  action: Action;
  /** False when a physical constraint blocks it (e.g. slate incompatibility). */
  admissible: boolean;
  blockedReason?: string;
  /** Volume actually delivered after constraint clipping, kbbl. */
  effectiveVolumeKbbl: number;
}

export interface Recommendation {
  id: string;
  scenarioId: string;
  rank: number;
  strategyName: string;
  actions: Action[];
  actionResults: ActionResult[];
  daysGained: number;
  incrementalCostUsd: number;
  costPerDayGained: number;
  /** Change in composite risk vs the do-nothing case. Negative is better. */
  riskDelta: number;
  reversibility: Reversibility;
  confidenceLabel: ConfidenceLabel;
  /** 0–1: share of perturbed scenarios in which this rank is unchanged. */
  rankStability: number;
  reasoning: string;
  tradeOff: string;
  constraintNote: string;
  assumptions: string[];
  alternativesConsidered: string[];
  /** DTFB with this strategy applied. */
  resultingDtfb: number;
  resultingCoveragePct: number;
}

export interface LedgerEntry {
  id: string;
  timestamp: string;
  scenarioSnapshot: Scenario;
  recommendationId: string;
  decision: DecisionOutcome;
  approver: string;
  rationale: string;
  frozenAssumptions: string[];
  projectedDtfb: number;
  realisedDtfb: number | null;
}

/* ------------------------------------------------------------------ */
/* Network container                                                   */
/* ------------------------------------------------------------------ */

export interface Network {
  suppliers: Supplier[];
  routes: Route[];
  vessels: Vessel[];
  ports: Port[];
  storageHubs: StorageHub[];
  facilities: Facility[];
  allocations: SupplyAllocation[];
  demandContracts: DemandContract[];
  alerts: Alert[];
  scenarios: Scenario[];
  strategyTemplates: StrategyTemplate[];
  ledger: LedgerEntry[];
}

/* ------------------------------------------------------------------ */
/* Solved state                                                        */
/* ------------------------------------------------------------------ */

export interface DailyPoint {
  day: number;
  arrivalsKbbl: number;
  runKbd: number;
  inventoryKbbl: number;
  usableInventoryKbbl: number;
}

export interface FacilityState {
  facilityId: string;
  name: string;
  criticality: Criticality;
  requiredRunKbd: number;
  minimumRunKbd: number;
  /** Days until run rate falls below minimum. `null` = no breach in horizon. */
  breachDay: number | null;
  /** Days until run rate falls below plan (earlier, softer signal). */
  curtailmentDay: number | null;
  daysOfCover: number;
  coveragePct: number;
  shortfallKbd: number;
  transitGapDays: number;
  bindingConstraint: string;
  atRisk: boolean;
  series: DailyPoint[];
}

export interface OciBreakdown {
  routeDiversity: number;
  supplierDiversity: number;
  inventoryCoverage: number;
  structuralDependency: number;
}

export interface TransitGap {
  /** Volume-weighted transit of the lanes lost to the disruption, days. */
  disruptedTransitDays: number;
  /** Volume-weighted transit of admissible replacement lanes, days. */
  replacementTransitDays: number;
  /** The hole substitution opens: replacement − disrupted, days. */
  transitGapDays: number;
  /** Day the gap opens (last pre-disruption arrival). */
  gapStartDay: number;
  /** Day the first substituted barrel lands. */
  gapEndDay: number;
  /** Replacement volume reachable within the envelope, kbd. */
  admissibleReplacementKbd: number;
  /** Replacement volume excluded by slate incompatibility, kbd. */
  blockedByslateKbd: number;
}

export interface SolvedState {
  scenario: Scenario;
  /** Primary metric: days until the first facility breaches minimum run. */
  daysToFirstBreach: number | null;
  bindingConstraint: string;
  bindingFacilityId: string | null;
  facilityStates: FacilityState[];
  supplyCoveragePct: number;
  incrementalCostUsd: number;
  volumeShortfallKbd: number;
  transitGap: TransitGap;
  oci: number;
  ociBreakdown: OciBreakdown;
  slateChecks: SlateCheck[];
  recommendations: Recommendation[];
  alerts: Alert[];
  horizonDays: number;
  /** Every assumption the solve rests on, for display next to any number. */
  assumptions: string[];
}
