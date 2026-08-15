/**
 * ORBIT — the solver.
 *
 *      Network  +  Scenario  ──▶  solve()  ──▶  SolvedState  ──▶  every screen
 *
 * This is the ONLY place solved business numbers are produced. No component,
 * chart, card or page may compute or invent its own.
 *
 * HONEST DESCRIPTION OF WHAT THIS IS:
 * deterministic constrained strategy scoring over a day-by-day material
 * balance. It is not a linear program, not a MILP, and contains no trained or
 * fitted model. Candidate strategies are authored; every number attached to
 * them here is computed by simulating them against the same network.
 */

import type {
  Action,
  Alert,
  ConfidenceLabel,
  Network,
  Recommendation,
  Reversibility,
  Scenario,
  SlateCheck,
  SolvedState,
  StrategyTemplate,
  TransitGap,
  FacilityState,
} from '@/types/orbit';
import { referenceScenario } from '@/data/network';
import {
  buildSlateMatrix,
  findReplacementLanes,
  round,
  sum,
  weightedMean,
} from '@/lib/calculations';
import { computeOci } from '@/lib/oci';
import { HORIZON_DAYS, simulate, type SimResult } from '@/lib/simulate';

/* ------------------------------------------------------------------ */
/* Transit gap                                                         */
/* ------------------------------------------------------------------ */

const computeTransitGap = (
  network: Network,
  scenario: Scenario,
  slateMatrix: SlateCheck[],
): TransitGap => {
  // What the disruption removes: volume on the closed corridor, weighted by
  // how quickly it used to arrive.
  const disrupted = network.allocations
    .map((a) => ({ a, route: network.routes.find((r) => r.id === a.routeId)! }))
    .filter((x) => x.route && x.route.corridor === 'hormuz');

  const disruptedTransitDays = weightedMean(
    disrupted.map((x) => ({ value: x.route.transitDays, weight: x.a.volumeKbd })),
  );

  const lanes = findReplacementLanes(network, scenario, slateMatrix);
  const admissible = lanes.filter((l) => l.compatible);
  const blocked = lanes.filter((l) => !l.compatible);

  const replacementTransitDays = weightedMean(
    admissible.map((l) => ({ value: l.transitDays, weight: l.headroomKbd })),
  );

  const gapStartDay = disruptedTransitDays;
  const gapEndDay = replacementTransitDays;

  return {
    disruptedTransitDays: round(disruptedTransitDays),
    replacementTransitDays: round(replacementTransitDays),
    transitGapDays: round(Math.max(0, replacementTransitDays - disruptedTransitDays)),
    gapStartDay: round(gapStartDay),
    gapEndDay: round(gapEndDay),
    admissibleReplacementKbd: round(sum(admissible.map((l) => l.headroomKbd))),
    blockedByslateKbd: round(sum(blocked.map((l) => l.headroomKbd))),
  };
};

/* ------------------------------------------------------------------ */
/* Cost                                                                */
/* ------------------------------------------------------------------ */

const unitCostUsdBbl = (sim: SimResult): number =>
  sim.deliveredKbbl > 0 ? sim.crudeCostUsd / (sim.deliveredKbbl * 1000) : 0;

/**
 * Disruption cost, on a like-for-like basis:
 *
 *   (extra paid per delivered barrel) × (barrels delivered)
 *   + penalties on obligations that could not be served
 *   + the cost of executing whatever actions were taken
 */
export const incrementalCostOf = (sim: SimResult, reference: SimResult): number => {
  const deltaUnit = unitCostUsdBbl(sim) - unitCostUsdBbl(reference);
  const procurement = deltaUnit * sim.deliveredKbbl * 1000;
  return procurement + sim.penaltyUsdTotal + sim.actionCostUsd;
};

/* ------------------------------------------------------------------ */
/* Facility states                                                     */
/* ------------------------------------------------------------------ */

const buildFacilityStates = (
  sim: SimResult,
  transitGap: TransitGap,
): FacilityState[] =>
  sim.facilities.map((fs) => {
    const coverage =
      fs.totalRequiredKbbl > 0
        ? (fs.totalActualKbbl / fs.totalRequiredKbbl) * 100
        : 100;
    const shortfall =
      (fs.totalRequiredKbbl - fs.totalActualKbbl) / Math.max(1, sim.windowDays);

    const binding =
      fs.breachDay !== null
        ? `${fs.facility.name} crude tank minimum`
        : fs.curtailmentDay !== null
          ? `${fs.facility.name} run curtailment (above minimum)`
          : 'No binding constraint within horizon';

    return {
      facilityId: fs.facility.id,
      name: fs.facility.name,
      criticality: fs.facility.criticality,
      requiredRunKbd: round(fs.requiredRunKbd),
      minimumRunKbd: fs.facility.minimumRunKbd,
      breachDay: fs.breachDay,
      curtailmentDay: fs.curtailmentDay,
      daysOfCover: round(fs.daysOfCover),
      coveragePct: round(coverage),
      shortfallKbd: round(Math.max(0, shortfall)),
      transitGapDays: transitGap.transitGapDays,
      bindingConstraint: binding,
      atRisk: fs.breachDay !== null,
      series: fs.series,
    };
  });

/* ------------------------------------------------------------------ */
/* Strategy evaluation — the basis of AMEND                            */
/* ------------------------------------------------------------------ */

export interface StrategyOutcome {
  dtfb: number | null;
  coveragePct: number;
  costUsd: number;
  sim: SimResult;
}

/**
 * Evaluate an ARBITRARY set of actions against a scenario.
 *
 * This is the function the AMEND interaction will call in Stage 3: remove one
 * action from a strategy, pass the remainder here, get a new DTFB and cost.
 * Strategies are therefore decomposable by construction, not by special case.
 */
export const evaluateStrategy = (
  network: Network,
  scenario: Scenario,
  actions: Action[],
): StrategyOutcome => {
  const slateMatrix = buildSlateMatrix(network);
  const sim = simulate(network, scenario, slateMatrix, actions);

  const breaches = sim.facilities
    .map((f) => f.breachDay)
    .filter((d): d is number => d !== null);

  const required = sum(sim.facilities.map((f) => f.totalRequiredKbbl));
  const actual = sum(sim.facilities.map((f) => f.totalActualKbbl));

  return {
    dtfb: breaches.length ? Math.min(...breaches) : null,
    coveragePct: required > 0 ? (actual / required) * 100 : 100,
    costUsd: sim.totalCostUsd,
    sim,
  };
};

const reversibilityOf = (actions: Action[]): Reversibility => {
  const reversible = actions.filter((a) => a.isReversible).length;
  if (reversible === actions.length) return 'reversible';
  if (reversible === 0) return 'irreversible';
  return 'partial';
};

/**
 * Composite risk delta vs the do-nothing case. Negative is an improvement.
 * Deliberately crude and deliberately transparent: irreversible commitments and
 * consumed buffer are penalties, continuity gained is a credit.
 */
const riskDeltaOf = (actions: Action[], daysGained: number): number => {
  const irreversible = actions.filter((a) => !a.isReversible).length;
  const bufferConsumed = actions.filter((a) => a.type === 'releaseInventory').length;
  const continuityCredit = Math.min(30, daysGained) * 1.2;
  return round(irreversible * 6 + bufferConsumed * 5 - continuityCredit);
};

/* ------------------------------------------------------------------ */
/* Confidence via perturbation                                         */
/* ------------------------------------------------------------------ */

/**
 * Confidence is EARNED, not asserted. We perturb the scenario parameters,
 * re-rank every strategy in each perturbed world, and report how often each
 * strategy holds the rank it holds in the base case.
 *
 * There is no percentage anywhere in this product that was made up.
 */
const PERTURBATIONS: Array<Partial<Scenario>> = [
  { freightIndex: -15 },
  { freightIndex: 15 },
  { altSupplierAvailPct: -15 },
  { altSupplierAvailPct: 15 },
  { demandDeltaPct: -3 },
  { demandDeltaPct: 3 },
  { warRiskPct: -0.3 },
  { warRiskPct: 0.3 },
  { freightIndex: 10, altSupplierAvailPct: -10 },
  { freightIndex: -10, altSupplierAvailPct: 10 },
  { demandDeltaPct: 2, altSupplierAvailPct: -10 },
  { demandDeltaPct: -2, altSupplierAvailPct: 10 },
];

const perturb = (scenario: Scenario, delta: Partial<Scenario>): Scenario => ({
  ...scenario,
  freightIndex: Math.max(50, scenario.freightIndex + (delta.freightIndex ?? 0)),
  altSupplierAvailPct: Math.min(
    100,
    Math.max(0, scenario.altSupplierAvailPct + (delta.altSupplierAvailPct ?? 0)),
  ),
  demandDeltaPct: scenario.demandDeltaPct + (delta.demandDeltaPct ?? 0),
  warRiskPct: Math.max(0, scenario.warRiskPct + (delta.warRiskPct ?? 0)),
});

const confidenceFrom = (stability: number): ConfidenceLabel =>
  stability >= 0.8 ? 'HIGH' : stability >= 0.55 ? 'MODERATE' : 'LOW';

/**
 * Ranking score: days of continuity bought, discounted by what each day costs.
 *
 * Continuity is the objective, so days gained dominate. Cost is the tie-break,
 * which is why a strategy that buys marginally more time at double the price
 * ranks below the cheaper one. A strategy that gains nothing is never ranked
 * above one that does, regardless of how little it costs.
 */
const scoreOutcome = (
  outcome: StrategyOutcome,
  baseDtfb: number | null,
  baseCost: number,
  horizon: number,
): number => {
  const resolved = outcome.dtfb ?? horizon;
  const base = baseDtfb ?? horizon;
  const daysGained = resolved - base;

  if (daysGained <= 0) return -1000 + daysGained;

  const incremental = outcome.costUsd - baseCost;
  const costPerDayUsdM = Math.max(0, incremental / daysGained) / 1_000_000;

  // Cost discounts the days bought; it cannot overturn them. A strategy buying
  // three times the continuity does not lose to a cheap one buying very little.
  // COST_HALF_LIFE is the cost per day at which a day counts for half as much.
  const COST_HALF_LIFE_USD_M = 60;
  const discounted = daysGained / (1 + costPerDayUsdM / COST_HALF_LIFE_USD_M);
  const breachFreeBonus = outcome.dtfb === null ? 10 : 0;

  return discounted + breachFreeBonus;
};

const rankStrategies = (
  network: Network,
  scenario: Scenario,
  templates: StrategyTemplate[],
  baseline: StrategyOutcome,
  horizon: number,
): Array<{ template: StrategyTemplate; outcome: StrategyOutcome; score: number }> =>
  templates
    .map((template) => {
      const outcome = evaluateStrategy(network, scenario, template.actions);
      return {
        template,
        outcome,
        score: scoreOutcome(outcome, baseline.dtfb, baseline.costUsd, horizon),
      };
    })
    .sort((a, b) => b.score - a.score);

/* ------------------------------------------------------------------ */
/* Alerts                                                              */
/* ------------------------------------------------------------------ */

const deriveAlerts = (network: Network, states: FacilityState[]): Alert[] =>
  network.alerts.map((alert) => {
    const facility = states.find((s) => s.facilityId === alert.entityRef);
    if (!facility) return alert;
    // Facility-linked alerts take their time-to-impact from the solve, not
    // from the authored placeholder.
    return {
      ...alert,
      timeToImpactDays: facility.breachDay ?? facility.curtailmentDay ?? alert.timeToImpactDays,
    };
  });

/* ------------------------------------------------------------------ */
/* solve()                                                             */
/* ------------------------------------------------------------------ */

export const solve = (network: Network, scenario: Scenario): SolvedState => {
  const slateMatrix = buildSlateMatrix(network);

  // Do-nothing case under this scenario.
  const baseSim = simulate(network, scenario, slateMatrix, []);
  const transitGap = computeTransitGap(network, scenario, slateMatrix);
  const facilityStates = buildFacilityStates(baseSim, transitGap);

  const breaches = facilityStates
    .map((f) => f.breachDay)
    .filter((d): d is number => d !== null);
  const daysToFirstBreach = breaches.length ? Math.min(...breaches) : null;
  const bindingFacility =
    daysToFirstBreach !== null
      ? facilityStates.find((f) => f.breachDay === daysToFirstBreach) ?? null
      : null;

  // Incremental cost is measured against the world where the corridor never
  // closed. Crucially it is computed on a UNIT basis: comparing total spend
  // would make a shortage look cheap, because barrels you never receive are
  // barrels you never pay for. What the disruption actually costs is the extra
  // paid per delivered barrel, plus the penalties on what could not be served.
  const referenceSim = simulate(network, referenceScenario, slateMatrix, []);
  const incrementalCostUsd = incrementalCostOf(baseSim, referenceSim);

  const totalRequired = sum(baseSim.facilities.map((f) => f.totalRequiredKbbl));
  const totalActual = sum(baseSim.facilities.map((f) => f.totalActualKbbl));
  const supplyCoveragePct =
    totalRequired > 0 ? (totalActual / totalRequired) * 100 : 100;
  const volumeShortfallKbd =
    (totalRequired - totalActual) / Math.max(1, baseSim.windowDays);

  const weightedCover = weightedMean(
    facilityStates.map((f) => ({ value: f.daysOfCover, weight: f.requiredRunKbd })),
  );
  const { oci, breakdown } = computeOci(
    network,
    slateMatrix,
    transitGap,
    weightedCover,
  );

  /* --- strategies ------------------------------------------------- */

  const baselineOutcome: StrategyOutcome = {
    dtfb: daysToFirstBreach,
    coveragePct: supplyCoveragePct,
    costUsd: baseSim.totalCostUsd,
    sim: baseSim,
  };

  const ranked = rankStrategies(
    network,
    scenario,
    network.strategyTemplates,
    baselineOutcome,
    HORIZON_DAYS,
  );

  // Rank stability across perturbed worlds → confidence.
  const stabilityCount = new Map<string, number>();
  for (const delta of PERTURBATIONS) {
    const p = perturb(scenario, delta);
    const pBase = evaluateStrategy(network, p, []);
    const pRanked = rankStrategies(network, p, network.strategyTemplates, pBase, HORIZON_DAYS);
    pRanked.forEach((entry, idx) => {
      const baseIdx = ranked.findIndex((r) => r.template.id === entry.template.id);
      if (baseIdx === idx) {
        stabilityCount.set(
          entry.template.id,
          (stabilityCount.get(entry.template.id) ?? 0) + 1,
        );
      }
    });
  }

  const recommendations: Recommendation[] = ranked.map((entry, idx) => {
    const { template, outcome } = entry;
    const resolved = outcome.dtfb ?? HORIZON_DAYS;
    const base = daysToFirstBreach ?? HORIZON_DAYS;
    const daysGained = resolved - base;
    const incremental = outcome.costUsd - baseSim.totalCostUsd;
    const stability =
      (stabilityCount.get(template.id) ?? 0) / PERTURBATIONS.length;

    const blocked = outcome.sim.actionResults.filter((r) => !r.admissible);
    const constraintNote = blocked.length
      ? blocked.map((b) => b.blockedReason).join(' · ')
      : 'All actions admissible within slate, lane and contract constraints.';

    return {
      id: template.id,
      scenarioId: scenario.id,
      rank: idx + 1,
      strategyName: template.strategyName,
      actions: template.actions,
      actionResults: outcome.sim.actionResults,
      daysGained: round(daysGained, 0),
      incrementalCostUsd: Math.round(incremental),
      costPerDayGained:
        daysGained > 0 ? Math.round(incremental / daysGained) : 0,
      riskDelta: riskDeltaOf(template.actions, daysGained),
      reversibility: reversibilityOf(template.actions),
      confidenceLabel: confidenceFrom(stability),
      rankStability: round(stability, 2),
      reasoning: template.reasoning,
      tradeOff: template.tradeOff,
      constraintNote,
      assumptions: template.assumptions,
      alternativesConsidered: template.alternativesConsidered,
      resultingDtfb: resolved,
      resultingCoveragePct: round(outcome.coveragePct),
    };
  });

  return {
    scenario,
    daysToFirstBreach,
    bindingConstraint:
      bindingFacility?.bindingConstraint ?? 'No breach within simulation horizon',
    bindingFacilityId: bindingFacility?.facilityId ?? null,
    facilityStates,
    supplyCoveragePct: round(supplyCoveragePct),
    incrementalCostUsd: Math.round(incrementalCostUsd),
    volumeShortfallKbd: round(Math.max(0, volumeShortfallKbd)),
    transitGap,
    oci,
    ociBreakdown: breakdown,
    slateChecks: slateMatrix,
    recommendations,
    alerts: deriveAlerts(network, facilityStates),
    horizonDays: baseSim.windowDays,
    assumptions: [
      `Corridor unavailable for ${scenario.durationDays} days from day 0`,
      `Freight rate index ${scenario.freightIndex} (100 = pre-disruption reference)`,
      `War-risk premium ${scenario.warRiskPct}% of cargo value`,
      `Alternate-supplier headroom obtainable at ${scenario.altSupplierAvailPct}%`,
      `Product offtake ${scenario.demandDeltaPct >= 0 ? '+' : ''}${scenario.demandDeltaPct}% vs plan`,
      'Cargoes already in passage complete their voyages',
      'Illustrative synthetic dataset — not operational data',
    ],
  };
};

export default solve;
