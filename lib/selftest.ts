/**
 * ORBIT — solver self-tests.
 *
 * Deterministic behavioural invariants, run in-process rather than through a
 * test framework so they can also be surfaced on the developer page. If any of
 * these fail, no screen built on top of the solver can be trusted.
 */

import type { Action, Network, Scenario } from '@/types/orbit';
import { referenceScenario } from '@/data/network';
import { buildSlateMatrix, checkSlate } from '@/lib/calculations';
import { evaluateStrategy, solve } from '@/lib/solve';
import { evaluateAmendedStrategy } from '@/lib/amend';
import { validate } from '@/lib/validate';

export interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const scenarioFor = (network: Network, days: number): Scenario => {
  const found = network.scenarios.find((s) => s.durationDays === days);
  if (found) return found;
  const base = network.scenarios.find((s) => s.isBaseline) ?? network.scenarios[0];
  return { ...base, id: `sc-ad-${days}`, durationDays: days, isBaseline: false };
};

const horizonOr = (v: number | null, fallback: number) => (v === null ? fallback : v);

export const runSelfTests = (network: Network): TestResult[] => {
  const results: TestResult[] = [];
  const baseline = network.scenarios.find((s) => s.isBaseline) ?? network.scenarios[0];

  /* -- 1 ------------------------------------------------------------ */
  {
    const v = validate(network);
    const solved = solve(network, baseline);
    const ok =
      v.valid &&
      solved.facilityStates.length === network.facilities.length &&
      Number.isFinite(solved.supplyCoveragePct) &&
      Number.isFinite(solved.oci);
    results.push({
      id: 'T1',
      name: 'Baseline scenario produces a valid solved state',
      passed: ok,
      detail: ok
        ? `Validation clean; DTFB ${solved.daysToFirstBreach ?? 'none'} d, OCI ${solved.oci}`
        : `Validation errors: ${v.errors.length}`,
    });
  }

  /* -- 2 ------------------------------------------------------------ */
  {
    const durations = [30, 60, 90, 180];
    const dtfbs = durations.map((d) =>
      horizonOr(solve(network, scenarioFor(network, d)).daysToFirstBreach, 9999),
    );
    // Longer closures may leave DTFB unchanged (the breach happens before the
    // corridor would have reopened) but must never improve it.
    const monotone = dtfbs.every((v, i) => i === 0 || v <= dtfbs[i - 1] + 1e-6);
    results.push({
      id: 'T2',
      name: 'Longer disruption never improves DTFB',
      passed: monotone,
      detail: durations.map((d, i) => `${d}d → ${dtfbs[i]}`).join('  ·  '),
    });
  }

  /* -- 3 ------------------------------------------------------------ */
  {
    const low: Scenario = { ...baseline, altSupplierAvailPct: 25 };
    const high: Scenario = { ...baseline, altSupplierAvailPct: 95 };
    const strategy = network.strategyTemplates.find((t) => t.id === 'str-substitute')
      ?? network.strategyTemplates[0];
    const lowOut = evaluateStrategy(network, low, strategy.actions);
    const highOut = evaluateStrategy(network, high, strategy.actions);
    const ok =
      horizonOr(lowOut.dtfb, 9999) <= horizonOr(highOut.dtfb, 9999) + 1e-6 &&
      lowOut.coveragePct <= highOut.coveragePct + 1e-6;
    results.push({
      id: 'T3',
      name: 'Reducing alternate-supplier availability never improves the result',
      passed: ok,
      detail: `25% → DTFB ${horizonOr(lowOut.dtfb, -1)}, cover ${lowOut.coveragePct.toFixed(1)}%  |  95% → DTFB ${horizonOr(highOut.dtfb, -1)}, cover ${highOut.coveragePct.toFixed(1)}%`,
    });
  }

  /* -- 4 ------------------------------------------------------------ */
  {
    const lowDemand = solve(network, { ...baseline, demandDeltaPct: -10 });
    const highDemand = solve(network, { ...baseline, demandDeltaPct: 12 });
    const ok = highDemand.supplyCoveragePct <= lowDemand.supplyCoveragePct + 1e-6;
    results.push({
      id: 'T4',
      name: 'Increasing demand never improves supply coverage',
      passed: ok,
      detail: `−10% → ${lowDemand.supplyCoveragePct.toFixed(1)}%  |  +12% → ${highDemand.supplyCoveragePct.toFixed(1)}%`,
    });
  }

  /* -- 5 ------------------------------------------------------------ */
  {
    const matrix = buildSlateMatrix(network);
    const blocked = matrix.filter((c) => !c.compatible);

    // Construct a substitution the physics forbids and confirm it is refused.
    const heavy = network.suppliers.find((s) => s.id === 's-basrah-heavy');
    const jam = network.facilities.find((f) => f.id === 'f-jam');
    const direct = heavy && jam ? checkSlate(heavy, jam).compatible : true;

    const probe = solve(network, baseline).recommendations.find(
      (r) => r.id === 'str-bypass',
    );
    const bypassBlocked = probe
      ? probe.actionResults.some((a) => !a.admissible)
      : false;

    const ok = blocked.length > 0 && direct === false && bypassBlocked;
    results.push({
      id: 'T5',
      name: 'Incompatible crude cannot be selected as a valid substitution',
      passed: ok,
      detail: `${blocked.length} blocked supplier/facility pairs; Basrah Heavy → Jamnagar admissible: ${direct}; a live strategy action was refused: ${bypassBlocked}`,
    });
  }

  /* -- 6 ------------------------------------------------------------ */
  {
    const hybrid = network.strategyTemplates.find((t) => t.id === 'str-hybrid');
    let ok = false;
    let detail = 'hybrid strategy not found';
    if (hybrid) {
      const full = evaluateStrategy(network, baseline, hybrid.actions);
      const reduced = evaluateStrategy(
        network,
        baseline,
        hybrid.actions.filter((a) => a.type !== 'releaseInventory'),
      );
      const fullD = horizonOr(full.dtfb, 9999);
      const reducedD = horizonOr(reduced.dtfb, 9999);
      ok = reducedD < fullD;
      detail = `full ${fullD} d → without inventory release ${reducedD} d (Δ ${reducedD - fullD})`;
    }
    results.push({
      id: 'T6',
      name: 'Removing a material action changes the strategy result (AMEND works)',
      passed: ok,
      detail,
    });
  }

  /* -- 7 ------------------------------------------------------------ */
  {
    const scenariosToCheck = [referenceScenario, ...network.scenarios];
    let negatives = 0;
    let minInv = Number.POSITIVE_INFINITY;
    for (const s of scenariosToCheck) {
      const solved = solve(network, s);
      for (const f of solved.facilityStates) {
        for (const p of f.series) {
          if (p.inventoryKbbl < -1e-6 || p.runKbd < -1e-6) negatives++;
          minInv = Math.min(minInv, p.inventoryKbbl);
        }
      }
    }
    results.push({
      id: 'T7',
      name: 'No negative inventory or run rate is ever produced',
      passed: negatives === 0,
      detail: `${negatives} violations across ${scenariosToCheck.length} scenarios; minimum inventory ${minInv.toFixed(1)} kbbl`,
    });
  }

  /* -- 8 ------------------------------------------------------------ */
  {
    const v = validate(network);
    const badRefs = v.errors.filter((e) => e.code === 'BAD_REF');
    results.push({
      id: 'T8',
      name: 'All entity references resolve',
      passed: badRefs.length === 0,
      detail: badRefs.length === 0
        ? `${v.checksRun} check groups run, no dangling references`
        : badRefs.map((e) => e.message).join(' | '),
    });
  }

  /* -- 9 ------------------------------------------------------------ */
  {
    const solved = solve(network, baseline);
    const hybrid = solved.recommendations.find((r) => r.id === 'str-hybrid');
    let ok = false;
    let detail = 'str-hybrid not present in recommendations';
    if (hybrid) {
      const fullDtfb = horizonOr(
        evaluateStrategy(network, baseline, hybrid.actions).dtfb,
        9999,
      );
      const amended = evaluateAmendedStrategy(
        network,
        baseline,
        hybrid,
        hybrid.actions.filter((a) => a.type !== 'releaseInventory'),
      );
      const amendedDtfb = horizonOr(amended.dtfb, 9999);

      // The amended plan is distinguishable from its source and carries no
      // fabricated confidence.
      const distinct =
        amended.id !== hybrid.id &&
        amended.id === `${hybrid.id}~amended` &&
        amended.isAmended &&
        amended.sourceRecommendationId === hybrid.id;
      const noFakeConfidence =
        amended.confidenceLabel === null &&
        amended.confidenceNote.length > 0;
      // Materially different from the source plan, not a silent no-op.
      const materiallyDifferent = amendedDtfb < fullDtfb;

      // An inadmissible action is surfaced with the solver's own reason, not
      // silently dropped or converted into a smaller success.
      const probe: Action = {
        id: 'ac-am-probe',
        type: 'substitute',
        targetEntityId: 's-basrah-heavy',
        facilityId: 'f-jam',
        description: 'probe: heavy sour crude outside Jamnagar slate envelope',
        volumeKbbl: 100,
        costUsd: 0,
        leadTimeDays: 1,
        isReversible: true,
      };
      const withProbe = evaluateAmendedStrategy(network, baseline, hybrid, [
        ...hybrid.actions,
        probe,
      ]);
      const probed = withProbe.actionResults.find((r) => r.action.id === probe.id);
      const surfaced =
        probed !== undefined &&
        !probed.admissible &&
        probed.effectiveVolumeKbbl === 0 &&
        Boolean(probed.blockedReason);

      ok = distinct && noFakeConfidence && materiallyDifferent && surfaced;
      detail = [
        `id '${amended.id}' distinct: ${distinct}`,
        `confidence ${amended.confidenceLabel}`,
        `DTFB ${fullDtfb} d → ${amendedDtfb} d after dropping inventory release`,
        `inadmissible probe surfaced: ${surfaced}`,
      ].join('  ·  ');
    }
    results.push({
      id: 'T9',
      name:
        'Amended plan is distinct, confidence-free, material and honest about inadmissible actions',
      passed: ok,
      detail,
    });
  }

  return results;
};

export default runSelfTests;
