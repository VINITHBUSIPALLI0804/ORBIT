/**
 * ORBIT — Decision Engine foundation: human-amended strategy evaluation.
 *
 * The Stage 3 workflow this exists for:
 *
 *     Recommended strategy
 *         ↓
 *     copy its Action[]
 *         ↓
 *     human modifies the Action[]
 *         ↓
 *     evaluateAmendedStrategy(network, scenario, source, amendedActions)
 *         ↓
 *     a comparable result the UI can put next to the original Recommendation
 *
 * DESIGN RULES:
 *  - A thin, honest layer over `evaluateStrategy()`. Every number exposed here
 *    is either already produced by the solver or computed with the solver's own
 *    functions on the same basis, so an amended plan compares directly with the
 *    Recommendation it amends.
 *  - The source Recommendation is never mutated. Amendments are ephemeral — no
 *    database, no API, no persistence.
 *  - Confidence is NEVER fabricated. Rank stability is earned by re-ranking
 *    authored templates across perturbed worlds (lib/solve.ts). An ad-hoc
 *    action set has no template to re-rank, so its confidence is deliberately
 *    `null`, alongside a note saying why.
 *  - Inadmissible actions are surfaced, not silently accepted: the solver's
 *    own per-action `ActionResult` list is returned as-is.
 */

import type {
  Action,
  ActionResult,
  Network,
  Recommendation,
  Scenario,
} from '@/types/orbit';
import { referenceScenario } from '@/data/network';
import { buildSlateMatrix, round, sum } from '@/lib/calculations';
import { HORIZON_DAYS, simulate } from '@/lib/simulate';
import { evaluateStrategy, incrementalCostOf } from '@/lib/solve';

export interface AmendedPlanResult {
  /**
   * `"${source.id}~amended"` — constructed from the source id so it can never
   * collide with an authored template id.
   */
  id: string;
  /** The recommendation this plan was copied from, left intact. */
  sourceRecommendationId: string;
  sourceStrategyName: string;
  /** Always true. This is a human variant, never an authored template. */
  isAmended: true;
  /** Days to first breach under the amended plan. `null` = no breach in horizon. */
  dtfb: number | null;
  /** Supply coverage, 0–100. Same basis as `Recommendation.resultingCoveragePct`. */
  coveragePct: number;
  /**
   * Incremental cost vs the pre-disruption reference — the same basis
   * `Recommendation.incrementalCostUsd` is computed on.
   */
  incrementalCostUsd: number;
  /** Total cost of running the amended plan. */
  costUsd: number;
  /** Mean unmet requirement, kbd. Same basis as `SolvedState.volumeShortfallKbd`. */
  volumeShortfallKbd: number;
  /** DTFB gained vs the do-nothing case in this scenario. Same basis as `Recommendation.daysGained`. */
  daysGained: number;
  /** The amended actions, copied — later caller mutation cannot corrupt this result. */
  actions: Action[];
  /** Per-action admissibility and clipping, straight from the existing solver. */
  actionResults: ActionResult[];
  /** Deliberately `null` — confidence cannot be earned for an ad-hoc plan. */
  confidenceLabel: null;
  confidenceNote: string;
}

export const evaluateAmendedStrategy = (
  network: Network,
  scenario: Scenario,
  source: Recommendation,
  amendedActions: Action[],
): AmendedPlanResult => {
  const outcome = evaluateStrategy(network, scenario, amendedActions);

  // Incremental cost is priced against the same pre-disruption reference the
  // rest of the product uses, so the amended plan and the strategy it amends
  // are measured on identical bases.
  const slateMatrix = buildSlateMatrix(network);
  const referenceSim = simulate(network, referenceScenario, slateMatrix, []);
  const incrementalCostUsd = incrementalCostOf(outcome.sim, referenceSim);

  const required = sum(outcome.sim.facilities.map((f) => f.totalRequiredKbbl));
  const actual = sum(outcome.sim.facilities.map((f) => f.totalActualKbbl));
  const volumeShortfallKbd =
    (required - actual) / Math.max(1, outcome.sim.windowDays);

  // Days gained is measured against the do-nothing case in THIS scenario — the
  // same baseline solve() ranks strategies against.
  const doNothing = evaluateStrategy(network, scenario, []);
  const resolved = outcome.dtfb ?? HORIZON_DAYS;
  const base = doNothing.dtfb ?? HORIZON_DAYS;
  const daysGained = resolved - base;

  return {
    id: `${source.id}~amended`,
    sourceRecommendationId: source.id,
    sourceStrategyName: source.strategyName,
    isAmended: true,
    dtfb: outcome.dtfb,
    coveragePct: outcome.coveragePct,
    incrementalCostUsd: Math.round(incrementalCostUsd),
    costUsd: outcome.costUsd,
    volumeShortfallKbd: round(Math.max(0, volumeShortfallKbd)),
    daysGained: round(daysGained, 0),
    actions: [...amendedActions],
    actionResults: outcome.sim.actionResults,
    confidenceLabel: null,
    confidenceNote:
      'No confidence label. Rank stability is earned only by re-ranking authored templates across perturbed worlds; an ad-hoc action set cannot be ranked.',
  };
};
