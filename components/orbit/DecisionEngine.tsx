'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Scenario } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { evaluateStrategy, solve } from '@/lib/solve';
import { evaluateAmendedStrategy } from '@/lib/amend';
import { round, sum } from '@/lib/calculations';
import type { SimResult } from '@/lib/simulate';

import OrbitShell from '@/components/orbit/OrbitShell';
import DecisionContext from '@/components/orbit/DecisionContext';
import RecommendationPanel from '@/components/orbit/RecommendationPanel';
import ActionPlan from '@/components/orbit/ActionPlan';
import AmendControls from '@/components/orbit/AmendControls';
import DecisionComparison, {
  type ComparisonValues,
} from '@/components/orbit/DecisionComparison';
import DecisionConfidence from '@/components/orbit/DecisionConfidence';
import DecisionStatus from '@/components/orbit/DecisionStatus';

type Mode = 'view' | 'amend' | 'approved' | 'rejected';

/** Mean unmet requirement, kbd — the same basis solve() uses. */
const shortfallOf = (sim: SimResult): number => {
  const required = sum(sim.facilities.map((f) => f.totalRequiredKbbl));
  const actual = sum(sim.facilities.map((f) => f.totalActualKbbl));
  return round(Math.max(0, (required - actual) / Math.max(1, sim.windowDays)));
};

interface DecisionRecord {
  outcome: 'approved' | 'rejected';
  amended: boolean;
  strategyName: string;
  actionCount: number;
  projectedFirstBreach: number | null;
}

/**
 * The Decision Engine. The interaction is the product:
 *
 *   recommend → inspect actions → amend → re-solve → see trade-off → decide
 *
 * The source recommendation is always solve()'s top-ranked strategy. Removing
 * an action triggers evaluateAmendedStrategy() — the amended numbers are the
 * solver's, never recomputed by hand. Approval/rejection is client state only.
 */
export default function DecisionEngine() {
  const scenario: Scenario = baselineScenario;
  const [mode, setMode] = useState<Mode>('view');
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [record, setRecord] = useState<DecisionRecord | null>(null);

  const solved = useMemo(() => solve(network, scenario), [scenario]);
  const source = solved.recommendations[0];
  const removedCount = removedIds.length;

  const amendedActions = useMemo(
    () => (source ? source.actions.filter((a) => !removedIds.includes(a.id)) : []),
    [source, removedIds],
  );

  // Re-solve only when the amended action list actually changes.
  const amendedResult = useMemo(() => {
    if (removedCount === 0 || !source) return null;
    return evaluateAmendedStrategy(network, scenario, source, amendedActions);
  }, [removedCount, source, scenario, amendedActions]);

  // Original side of the comparison: the recommendation's own outcome,
  // shortfall derived from evaluateStrategy() on its own actions so both
  // sides are measured identically.
  const originalComparison: ComparisonValues | null = useMemo(() => {
    if (!source) return null;
    const outcome = evaluateStrategy(network, scenario, source.actions);
    return {
      dtfb: source.resultingDtfb,
      coveragePct: source.resultingCoveragePct,
      shortfallKbd: shortfallOf(outcome.sim),
      costUsd: source.incrementalCostUsd,
      daysGained: source.daysGained,
    };
  }, [source, scenario]);

  const removedActions = useMemo(
    () => (source ? source.actions.filter((a) => removedIds.includes(a.id)) : []),
    [source, removedIds],
  );

  const removeAction = useCallback((id: string) => {
    setRemovedIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }, []);

  const enterAmend = useCallback(() => {
    setRemovedIds([]);
    setMode('amend');
  }, []);

  const cancelAmend = useCallback(() => {
    setRemovedIds([]);
    setMode('view');
  }, []);

  const resetAmendments = useCallback(() => {
    setRemovedIds([]);
  }, []);

  const approve = useCallback(() => {
    if (!source) return;
    const amended = removedCount > 0 && amendedResult !== null;
    setRecord({
      outcome: 'approved',
      amended,
      strategyName: source.strategyName,
      actionCount: amended ? amendedResult.actions.length : source.actions.length,
      projectedFirstBreach: amended ? amendedResult.dtfb : source.resultingDtfb,
    });
    setMode('approved');
  }, [source, removedCount, amendedResult]);

  const reject = useCallback(() => {
    if (!source) return;
    setRecord({
      outcome: 'rejected',
      amended: removedCount > 0,
      strategyName: source.strategyName,
      actionCount:
        removedCount > 0 && amendedResult ? amendedResult.actions.length : source.actions.length,
      projectedFirstBreach: null,
    });
    setMode('rejected');
  }, [source, removedCount, amendedResult]);

  const resume = useCallback(() => {
    setRecord(null);
    setRemovedIds([]);
    setMode('view');
  }, []);

  const terminal = mode === 'approved' || mode === 'rejected';

  return (
    <OrbitShell
      title="Decision Engine"
      links={[
        { href: '/simulate', label: 'Scenario Lab' },
        { href: '/network', label: 'Network & Exposure' },
      ]}
    >
      <div className="space-y-12 sm:space-y-16">
        <header className="space-y-1.5 border-b border-orbit-border pb-6">
          <h1 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink">
            Decision Engine
          </h1>
          <p className="text-sm text-orbit-ink-dim">
            Given that consequence, what should I approve?
          </p>
        </header>

        {terminal ? (
          record && (
            <DecisionStatus
              outcome={record.outcome}
              strategyName={record.strategyName}
              actionCount={record.actionCount}
              projectedFirstBreach={record.projectedFirstBreach}
              amended={record.amended}
              onResume={resume}
            />
          )
        ) : (
          <>
            <DecisionContext scenario={scenario} solved={solved} />

            {source && (
              <>
                <RecommendationPanel recommendation={source} />

                <ActionPlan
                  actions={amendedActions}
                  actionResults={
                    mode === 'amend' && amendedResult
                      ? amendedResult.actionResults
                      : source.actionResults
                  }
                  editable={mode === 'amend'}
                  removedCount={removedCount}
                  onRemove={removeAction}
                />

                {mode === 'amend' && amendedResult && originalComparison && (
                  <>
                    <DecisionComparison
                      original={originalComparison}
                      amended={{
                        dtfb: amendedResult.dtfb,
                        coveragePct: amendedResult.coveragePct,
                        shortfallKbd: amendedResult.volumeShortfallKbd,
                        costUsd: amendedResult.incrementalCostUsd,
                        daysGained: amendedResult.daysGained,
                      }}
                      removed={removedActions}
                    />
                    <DecisionConfidence confidenceLabel={null} />
                  </>
                )}

                <AmendControls
                  mode={mode === 'amend' ? 'amend' : 'view'}
                  removedCount={removedCount}
                  onEnterAmend={enterAmend}
                  onCancel={cancelAmend}
                  onReset={resetAmendments}
                  onApprove={approve}
                  onReject={reject}
                />
              </>
            )}
          </>
        )}

        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint">
          Recommend · amend · re-solve · decide — the human approves. Illustrative
          synthetic dataset — not operational data. Deterministic constrained
          strategy scoring; no trained model, no external calls.
        </footer>
      </div>
    </OrbitShell>
  );
}
