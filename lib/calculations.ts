/**
 * ORBIT — calculation primitives.
 *
 * Small, pure, individually testable. Anything that could otherwise be
 * duplicated across the solver, the validator or a future screen lives here.
 */

import type {
  Facility,
  Network,
  Route,
  Scenario,
  SlateCheck,
  Supplier,
} from '@/types/orbit';

/* ------------------------------------------------------------------ */
/* Numeric helpers                                                     */
/* ------------------------------------------------------------------ */

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export const round = (v: number, dp = 1): number => {
  const f = 10 ** dp;
  return Math.round(v * f) / f;
};

export const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

/**
 * Herfindahl–Hirschman concentration of a set of volumes, 0–1.
 * 1 = everything on one lane. Lower is more diversified.
 */
export const herfindahl = (volumes: number[]): number => {
  const total = sum(volumes);
  if (total <= 0) return 1;
  return sum(volumes.map((v) => (v / total) ** 2));
};

/**
 * Convert an HHI into a 0–1 diversity score, normalised against the best
 * achievable concentration for `slots` equally weighted options.
 */
export const diversityScore = (volumes: number[], slots: number): number => {
  if (slots <= 1) return 0;
  const hhi = herfindahl(volumes);
  const best = 1 / slots;
  return clamp((1 - hhi) / (1 - best), 0, 1);
};

/* ------------------------------------------------------------------ */
/* Slate compatibility — the hard physical constraint                  */
/* ------------------------------------------------------------------ */

/**
 * A refinery is configured for a crude envelope. Crude that is too heavy, too
 * light, or too sour cannot simply be substituted in, regardless of price or
 * availability. This is the constraint that makes "just buy elsewhere" false.
 */
export const checkSlate = (
  supplier: Supplier,
  facility: Facility,
): SlateCheck => {
  const { apiMin, apiMax, sulphurMax } = facility.slateEnvelope;
  const reasons: string[] = [];

  if (supplier.sulphurPct > sulphurMax) {
    reasons.push(
      `sulphur ${supplier.sulphurPct.toFixed(2)}% exceeds ${sulphurMax.toFixed(2)}% envelope ceiling`,
    );
  }
  if (supplier.apiGravity > apiMax) {
    reasons.push(
      `${supplier.apiGravity.toFixed(1)}° API exceeds ${apiMax.toFixed(1)}° envelope ceiling`,
    );
  }
  if (supplier.apiGravity < apiMin) {
    reasons.push(
      `${supplier.apiGravity.toFixed(1)}° API below ${apiMin.toFixed(1)}° envelope floor`,
    );
  }

  return {
    supplierId: supplier.id,
    facilityId: facility.id,
    compatible: reasons.length === 0,
    reason: reasons.length
      ? `${supplier.grade} incompatible with ${facility.name}: ${reasons.join('; ')}`
      : `${supplier.grade} within ${facility.name} processing envelope`,
  };
};

export const buildSlateMatrix = (network: Network): SlateCheck[] =>
  network.facilities.flatMap((f) =>
    network.suppliers.map((s) => checkSlate(s, f)),
  );

export const isCompatible = (
  matrix: SlateCheck[],
  supplierId: string,
  facilityId: string,
): boolean =>
  matrix.find((c) => c.supplierId === supplierId && c.facilityId === facilityId)
    ?.compatible ?? false;

/* ------------------------------------------------------------------ */
/* Cost                                                                */
/* ------------------------------------------------------------------ */

/**
 * Indicative gross refining margin. Used to price demand curtailment: shedding
 * offtake avoids a penalty but forfeits the margin on every barrel not sold.
 * Without this, the engine would treat "stop serving customers" as free.
 */
export const REFINING_MARGIN_USD_BBL = 9.5;

/**
 * Strategic reserve is not free volume. Releasing it creates a replacement
 * liability at prevailing landed cost — the barrels must be bought back, and
 * bought back into a disrupted market. Without this, the engine would treat
 * "empty the reserve" as free days.
 */
export const RESERVE_REPLACEMENT_PREMIUM = 1.08;

/**
 * Landed cost per barrel = cargo + freight (scaled by the rate index) +
 * war-risk premium charged as a percentage of cargo value.
 */
export const landedCostUsdBbl = (
  supplier: Supplier,
  route: Route,
  scenario: Scenario,
): number => {
  const freight = route.freightUsdBbl * (scenario.freightIndex / 100);
  // The corridor's own risk profile and the scenario premium compound: a Cape
  // routing does not attract the same premium as a Gulf transit.
  const riskPct = Math.max(route.warRiskPct, scenario.warRiskPct * (route.corridor === 'hormuz' ? 1 : 0.4));
  const warRisk = supplier.fobPriceUsdBbl * (riskPct / 100);
  return supplier.fobPriceUsdBbl + freight + warRisk;
};

/* ------------------------------------------------------------------ */
/* Corridor availability                                               */
/* ------------------------------------------------------------------ */

export const routeStatusFactor = (route: Route): number => {
  switch (route.status) {
    case 'open':
      return 1;
    case 'constrained':
      return 0.8;
    case 'closed':
      return 0;
  }
};

/**
 * Fraction of a lane's contracted volume actually arriving on a given day.
 *
 * The disruption closes the corridor at day 0. Cargoes already at sea keep
 * landing for `transitDays`; after that the lane is dry until the closure ends
 * and a fresh voyage completes. This lag is where the Transit Gap comes from.
 */
export const laneArrivalFactor = (
  route: Route,
  scenario: Scenario,
  day: number,
): number => {
  const base = routeStatusFactor(route);
  if (base === 0) return 0;
  if (scenario.durationDays <= 0 || route.corridor !== 'hormuz') return base;

  if (day < route.transitDays) return base; // already in passage
  if (day >= scenario.durationDays + route.transitDays) return base; // resumed
  return 0; // the dry window
};

/**
 * Alternate-corridor SPOT barrels are contested during a closure: every other
 * refiner is reaching for the same replacement cargoes at the same moment.
 * Cargoes already committed land first, so the contestation only bites after a
 * short lag. Term barrels are contractually protected and unaffected.
 *
 * This is why `altSupplierAvailPct` moves the outcome even when the user takes
 * no action — availability is a property of the market, not of the plan.
 */
export const SPOT_CONTESTATION_LAG_DAYS = 15;

export const spotContestationFactor = (
  supplier: Supplier,
  scenario: Scenario,
  day: number,
): number => {
  if (scenario.durationDays <= 0) return 1;
  if (supplier.contractType !== 'spot') return 1;
  if (supplier.corridor === 'hormuz') return 1;
  if (day < SPOT_CONTESTATION_LAG_DAYS) return 1;
  return clamp(scenario.altSupplierAvailPct / 100, 0, 1);
};

/* ------------------------------------------------------------------ */
/* Transit gap                                                         */
/* ------------------------------------------------------------------ */

export interface ReplacementLane {
  supplierId: string;
  routeId: string;
  facilityId: string;
  headroomKbd: number;
  transitDays: number;
  compatible: boolean;
  reason: string;
}

/**
 * Every lane that could in principle replace lost corridor volume for a
 * facility: an alternate-corridor supplier with unlifted headroom, reaching
 * that facility's discharge port. Compatibility is evaluated but not filtered
 * here — the blocked volume is itself a finding worth showing.
 */
export const findReplacementLanes = (
  network: Network,
  scenario: Scenario,
  slateMatrix: SlateCheck[],
): ReplacementLane[] => {
  const lanes: ReplacementLane[] = [];

  for (const facility of network.facilities) {
    for (const supplier of network.suppliers) {
      if (supplier.corridor === 'hormuz') continue;

      const route = network.routes.find(
        (r) =>
          r.destPortId === facility.inboundPortId &&
          network.ports.find((p) => p.id === r.originPortId)?.country ===
            supplier.country &&
          r.corridor === supplier.corridor,
      );
      if (!route) continue;

      const lifted = sum(
        network.allocations
          .filter((a) => a.supplierId === supplier.id)
          .map((a) => a.volumeKbd),
      );
      const obtainable =
        supplier.nominalVolumeKbd * (supplier.availabilityPct / 100);
      const headroom = Math.max(0, obtainable - lifted) *
        (scenario.altSupplierAvailPct / 100) *
        routeStatusFactor(route);

      if (headroom <= 0) continue;

      const check = slateMatrix.find(
        (c) => c.supplierId === supplier.id && c.facilityId === facility.id,
      );

      lanes.push({
        supplierId: supplier.id,
        routeId: route.id,
        facilityId: facility.id,
        headroomKbd: headroom,
        transitDays: route.transitDays,
        compatible: check?.compatible ?? false,
        reason: check?.reason ?? 'no slate check available',
      });
    }
  }

  return lanes;
};

/** Volume-weighted mean, returning 0 for an empty set. */
export const weightedMean = (
  pairs: Array<{ value: number; weight: number }>,
): number => {
  const w = sum(pairs.map((p) => p.weight));
  if (w <= 0) return 0;
  return sum(pairs.map((p) => p.value * p.weight)) / w;
};
