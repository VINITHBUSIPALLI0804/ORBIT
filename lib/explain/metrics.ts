/**
 * Presentation-only terminology for ORBIT.
 * Solver/internal field names stay unchanged; these are display labels.
 */

export type MetricKey =
  | 'dtfb'
  | 'oci'
  | 'transitGap'
  | 'supplyCoverage'
  | 'volumeShortfall'
  | 'incrementalCost'
  | 'supplierHhi'
  | 'routeHhi'
  | 'workingStock'
  | 'slate'
  | 'kbd'
  | 'kbbl';

export interface MetricExplain {
  key: MetricKey;
  /** Primary human label shown in UI */
  label: string;
  /** Optional short technical alias */
  alias?: string;
  /** One-line plain English */
  summary: string;
  what: string;
  why: string;
  how: string;
  interpret?: string;
}

export const METRICS: Record<MetricKey, MetricExplain> = {
  dtfb: {
    key: 'dtfb',
    label: 'Days to first breach',
    alias: 'DTFB',
    summary:
      'Estimated days before the first facility crosses its minimum operating threshold.',
    what: 'The projected number of days until usable crude inventory at a binding facility falls below its minimum sustainable operating requirement.',
    why: 'This is the earliest physical continuity failure under the current disruption and response plan.',
    how: 'ORBIT solves inventory drawdown day-by-day from cargo arrivals, consumption, and working stock.',
    interpret: 'A higher number means more time before operations are physically constrained.',
  },
  oci: {
    key: 'oci',
    label: 'Operational Continuity Index',
    alias: 'OCI',
    summary: 'Composite resilience score from supply diversity, route diversity, and inventory cover.',
    what: 'A 0–100 score summarizing how resilient the network remains under the modeled disruption.',
    why: 'It gives leaders a single continuity signal without hiding the underlying drivers.',
    how: 'ORBIT combines supply mix, route options, and usable inventory coverage from the solved network state.',
    interpret: 'Higher is more resilient. Compare before and after a response — not as an absolute grade.',
  },
  transitGap: {
    key: 'transitGap',
    label: 'Transit gap',
    summary:
      'Days between the last disrupted cargo arrival and the first viable replacement arrival.',
    what: 'The open window after disrupted cargo stops arriving and before replacement cargo can land.',
    why: 'Inventory must physically cover this window. If it cannot, facilities risk crossing minimum run thresholds.',
    how: 'ORBIT compares arrival timing on disrupted corridors with replacement corridor transit times.',
  },
  supplyCoverage: {
    key: 'supplyCoverage',
    label: 'Supply coverage',
    summary: 'Share of planned crude demand that remains fulfilled under the scenario.',
    what: 'Percentage of required daily crude volume that can still be delivered.',
    why: 'Shows how much of the system’s planned supply still works after disruption and mitigation.',
    how: 'Derived from solved allocations versus facility crude requirements.',
  },
  volumeShortfall: {
    key: 'volumeShortfall',
    label: 'Daily supply shortfall',
    summary: 'Missing crude volume per day after disruption and any selected response.',
    what: 'Thousand barrels per day of crude demand that remain unmet.',
    why: 'Shortfall drives inventory drawdown and eventual facility risk.',
    how: 'Requirement minus delivered volume from the deterministic solve.',
  },
  incrementalCost: {
    key: 'incrementalCost',
    label: 'Incremental response cost',
    summary: 'Extra cost of the selected response relative to doing nothing.',
    what: 'Estimated additional USD cost of mitigation actions such as reroutes and inventory release.',
    why: 'Continuity gains must be weighed against cost.',
    how: 'Summed from strategy action costs in the solver recommendation set.',
  },
  supplierHhi: {
    key: 'supplierHhi',
    label: 'Supplier concentration',
    alias: 'HHI',
    summary: 'How concentrated crude supply is across suppliers. Higher means more dependency risk.',
    what: 'Herfindahl–Hirschman Index of supplier volume shares.',
    why: 'A concentrated supplier base means one disruption can remove a large share of supply.',
    how: 'Computed from allocated supplier volumes in the solved network.',
    interpret: 'Lower concentration generally means more resilient supply diversity.',
  },
  routeHhi: {
    key: 'routeHhi',
    label: 'Route concentration',
    alias: 'HHI',
    summary: 'How concentrated deliveries are across shipping corridors.',
    what: 'Concentration index of route/corridor volume shares.',
    why: 'Heavy reliance on one corridor (for example Hormuz) creates structural exposure.',
    how: 'Computed from allocated route volumes in the solved network.',
  },
  workingStock: {
    key: 'workingStock',
    label: 'Usable inventory',
    summary: 'Crude available to sustain operations before strategic or locked reserves.',
    what: 'Working stock that can be drawn to bridge delayed cargo arrivals.',
    why: 'This is the physical buffer that covers the transit gap.',
    how: 'Taken from facility inventory series in the solve.',
  },
  slate: {
    key: 'slate',
    label: 'Crude compatibility',
    alias: 'Slate',
    summary: 'Whether a crude grade can be processed by a given refinery.',
    what: 'Physical property fit (for example API gravity and sulphur) against a facility operating envelope.',
    why: 'A cheaper or nearer cargo is useless if the refinery cannot run it.',
    how: 'Compatibility checks in the network model block incompatible supplier–facility pairs.',
  },
  kbd: {
    key: 'kbd',
    label: 'Thousand barrels per day',
    alias: 'kbd',
    summary: 'Daily crude volume unit used throughout ORBIT.',
    what: 'One thousand barrels of crude oil per day.',
    why: 'Standard unit for refining and shipping continuity analysis.',
    how: 'All solver volumes are expressed in this unit.',
  },
  kbbl: {
    key: 'kbbl',
    label: 'Thousand barrels',
    alias: 'kbbl',
    summary: 'Cargo or inventory volume unit (not a daily rate).',
    what: 'One thousand barrels of crude as a stock quantity.',
    why: 'Used for cargo sizes and tank inventories.',
    how: 'Inventory and cargo fields from the network model.',
  },
};

export function metricLabel(key: MetricKey): string {
  return METRICS[key].label;
}
