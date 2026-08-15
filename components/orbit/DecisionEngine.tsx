'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Recommendation, Scenario, SolvedState } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { evaluateStrategy, solve } from '@/lib/solve';
import { evaluateAmendedStrategy, type AmendedPlanResult } from '@/lib/amend';
import { round, sum } from '@/lib/calculations';
import type { SimResult } from '@/lib/simulate';
import {
  saveDecision,
  type LedgerPlanSnapshot,
  type PrototypeDecisionRecord,
} from '@/lib/decisionVault';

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

const shortfallOf = (sim: SimResult): number => {
  const required = sum(sim.facilities.map((f) => f.totalRequiredKbbl));
  const actual = sum(sim.facilities.map((f) => f.totalActualKbbl));
  return round(Math.max(0, (required - actual) / Math.max(1, sim.windowDays)));
};

interface DecisionRecordState {
  outcome: 'approved' | 'rejected';
  amended: boolean;
  strategyName: string;
  actionCount: number;
  projectedFirstBreach: number | null;
}

const ASSUMPTION_DISCLAIMER = 'synthetic dataset';

const freezeDecision = (
  status: 'approved' | 'rejected',
  source: Recommendation,
  scenario: Scenario,
  solved: SolvedState,
  amended: boolean,
  amendedResult: AmendedPlanResult | null,
): PrototypeDecisionRecord => {
  const stamp = Date.now();
  const { original, proposed } = buildPlans(source, amended, amendedResult);
  return {
    kind: 'prototype',
    id: `lg-${stamp}`,
    createdAt: new Date(stamp).toISOString(),
    status,
    amended,
    scenario,
    original,
    proposed,
    frozenAssumptions: solved.assumptions.filter(
      (a) => !a.toLowerCase().includes(ASSUMPTION_DISCLAIMER),
    ),
    rationale: '',
  };
};

const buildPlans = (
  source: Recommendation,
  amended: boolean,
  amendedResult: AmendedPlanResult | null,
): { original: LedgerPlanSnapshot; proposed: LedgerPlanSnapshot } => {
  const original: LedgerPlanSnapshot = {
    strategyName: source.strategyName,
    recommendationId: source.id,
    actions: source.actions,
    actionResults: source.actionResults,
    dtfb: source.resultingDtfb,
    coveragePct: source.resultingCoveragePct,
    incrementalCostUsd: source.incrementalCostUsd,
    daysGained: source.daysGained,
    confidenceLabel: source.confidenceLabel,
    reversibility: source.reversibility,
    confidenceNote: null,
  };
  if (!amended || !amendedResult) return { original, proposed: original };
  return {
    original,
    proposed: {
      strategyName: source.strategyName,
      recommendationId: amendedResult.id,
      actions: amendedResult.actions,
      actionResults: amendedResult.actionResults,
      dtfb: amendedResult.dtfb,
      coveragePct: amendedResult.coveragePct,
      incrementalCostUsd: amendedResult.incrementalCostUsd,
      daysGained: amendedResult.daysGained,
      confidenceLabel: null,
      reversibility: null,
      confidenceNote: amendedResult.confidenceNote,
    },
  };
};

/**
 * The Decision Engine:
 * recommend → inspect actions → amend → re-solve → evaluate trade-off → decide.
 */
export default function DecisionEngine() {
  const scenario: Scenario = baselineScenario;
  const [mode, setMode] = useState<Mode>('view');
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [record, setRecord] = useState<DecisionRecordState | null>(null);

  const solved = useMemo(() => solve(network, scenario), [scenario]);
  const source = solved.recommendations[0];
  const removedCount = removedIds.length;

  const amendedActions = useMemo(
    () => (source ? source.actions.filter((a) => !removedIds.includes(a.id)) : []),
    [source, removedIds],
  );

  const amendedResult = useMemo(() => {
    if (removedCount === 0 || !source) return null;
    return evaluateAmendedStrategy(network, scenario, source, amendedActions);
  }, [removedCount, source, scenario, amendedActions]);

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
    const record = freezeDecision('approved', source, scenario, solved, amended, amendedResult);
    saveDecision(record);

    // Persist to Prisma database
    fetch('/api/decisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'approved',
        amended,
        scenarioLabel: scenario.label,
        strategyName: source.strategyName,
        actionCount: amended ? amendedResult.actions.length : source.actions.length,
        projectedBreach: amended ? amendedResult.dtfb : source.resultingDtfb,
        rationale: record.rationale,
        frozenAssumptions: record.frozenAssumptions,
        actions: source.actions.map((a) => ({ id: a.id, type: a.type, description: a.description })),
      }),
    }).catch(() => {});

    setRecord({
      outcome: 'approved',
      amended,
      strategyName: source.strategyName,
      actionCount: amended ? amendedResult.actions.length : source.actions.length,
      projectedFirstBreach: amended ? amendedResult.dtfb : source.resultingDtfb,
    });
    setMode('approved');
  }, [source, removedCount, amendedResult, scenario, solved]);

  const reject = useCallback(() => {
    if (!source) return;
    const amended = removedCount > 0;
    const record = freezeDecision('rejected', source, scenario, solved, amended, amendedResult);
    saveDecision(record);

    // Persist to Prisma database
    fetch('/api/decisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'rejected',
        amended,
        scenarioLabel: scenario.label,
        strategyName: source.strategyName,
        actionCount: removedCount > 0 && amendedResult ? amendedResult.actions.length : source.actions.length,
        projectedBreach: null,
        rationale: record.rationale,
        frozenAssumptions: record.frozenAssumptions,
        actions: source.actions.map((a) => ({ id: a.id, type: a.type, description: a.description })),
      }),
    }).catch(() => {});

    setRecord({
      outcome: 'rejected',
      amended: removedCount > 0,
      strategyName: source.strategyName,
      actionCount:
        removedCount > 0 && amendedResult ? amendedResult.actions.length : source.actions.length,
      projectedFirstBreach: null,
    });
    setMode('rejected');
  }, [source, removedCount, amendedResult, scenario, solved]);

  const resume = useCallback(() => {
    setRecord(null);
    setRemovedIds([]);
    setMode('view');
  }, []);

  const terminal = mode === 'approved' || mode === 'rejected';

  return (
    <OrbitShell
      title="Decision Engine"
      scenarioContext="Baseline · 90-Day Closure"
    >
      <div className="space-y-12 sm:space-y-16">
        <header className="border-b border-orbit-border pb-6">
          <h1 className="font-display text-3xl tracking-tight text-orbit-ink sm:text-4xl lg:text-5xl">
            Review response
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-3xl">
            Evaluate ORBIT&apos;s recommended response. You can modify specific actions to see how
            the physical consequences change, then approve or reject the plan.
          </p>

          <ol className="mt-5 flex flex-wrap items-center gap-3 text-xs text-orbit-ink-faint">
            {[
              { label: 'Review', on: true },
              { label: 'Amend', on: mode === 'amend' || removedCount > 0 },
              { label: 'Re-solve', on: mode === 'amend' && removedCount > 0 },
              { label: 'Decide', on: mode === 'approved' || mode === 'rejected' },
            ].map((step, idx) => (
              <li key={step.label} className="flex items-center gap-3">
                {idx > 0 && (
                  <span className="text-orbit-border-strong" aria-hidden="true" />
                )}
                <span
                  className={`px-2 py-0.5 transition-colors ${
                    step.on
                      ? 'text-orbit-amber font-medium'
                      : ''
                  }`}
                >
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        </header>

        {terminal ? (
          record && (
            <div className="space-y-8">
              <DecisionStatus
                outcome={record.outcome}
                strategyName={record.strategyName}
                actionCount={record.actionCount}
                projectedFirstBreach={record.projectedFirstBreach}
                amended={record.amended}
                onResume={resume}
              />
              <div className="flex justify-end">
                <Link
                  href="/ledger"
                  className="border border-orbit-amber bg-orbit-amber px-6 py-3 text-xs font-semibold text-[var(--orbit-bg)] hover:bg-orbit-amber/90 transition-colors"
                >
                  View in Ledger
                </Link>
              </div>
            </div>
          )
        ) : (
          <>
            {/* 1. ENTRY PHYSICAL CONTEXT */}
            <DecisionContext scenario={scenario} solved={solved} />

            {source && (
              <>
                {/* 2. ORBIT TOP RECOMMENDATION HERO */}
                <RecommendationPanel recommendation={source} />

                {/* 3. AUTHORIZED ACTION PLAN (EDITABLE IN AMEND MODE) */}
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

                {/* Visible recalculation cue when amending */}
                {mode === 'amend' && removedCount > 0 && (
                  <div
                    role="status"
                    className="flex items-center gap-3 border border-orbit-amber/40 bg-orbit-amber-soft px-4 py-3"
                  >
                    <span
                      className="inline-block h-4 w-4 rounded-full border-2 border-orbit-amber border-t-transparent orbit-resolve-spinner"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-medium text-orbit-amber">
                        Recalculating consequences
                      </p>
                      <p className="mt-0.5 text-xs text-orbit-ink-dim">
                        {removedCount} action{removedCount === 1 ? '' : 's'} removed. Comparing
                        your modified plan against the original recommendation.
                      </p>
                    </div>
                  </div>
                )}

                {/* 4. RE-SOLVED TRADE-OFF COMPARISON */}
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

                {/* 5. DECISION CONTROLS (AMEND / APPROVE / REJECT) */}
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
          The human operator authorizes every action. Illustrative synthetic dataset — not operational data.
        </footer>
      </div>
    </OrbitShell>
  );
}
