'use client';

import { useCallback, useMemo } from 'react';
import type { LedgerEntry, StrategyTemplate } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import {
  clearDecision,
  saveDecision,
  useDecisionRecord,
} from '@/lib/decisionVault';

import OrbitShell from '@/components/orbit/OrbitShell';
import LedgerHeader, { type DecisionStatusView } from '@/components/orbit/LedgerHeader';
import DecisionLifecycle, { type LifecycleStatus } from '@/components/orbit/DecisionLifecycle';
import DecisionRecordPanel from '@/components/orbit/DecisionRecordPanel';
import DecisionSnapshot, { type SnapshotView } from '@/components/orbit/DecisionSnapshot';
import DecisionHistory, { type HistoryRow } from '@/components/orbit/DecisionHistory';
import ReviewLinks from '@/components/orbit/ReviewLinks';

const resolveSeededRow = (
  entry: LedgerEntry,
  templates: StrategyTemplate[],
): HistoryRow => ({
  id: entry.id,
  timestamp: entry.timestamp,
  scenarioLabel: entry.scenarioSnapshot.label,
  strategyName:
    templates.find((t) => t.id === entry.recommendationId)?.strategyName ??
    entry.recommendationId,
  decision: entry.decision,
  projectedDtfb: entry.projectedDtfb,
  realisedDtfb: entry.realisedDtfb,
  rationale: entry.rationale,
  isPrototype: false,
  actionCount:
    templates.find((t) => t.id === entry.recommendationId)?.actions.length ?? null,
  assumptionCount: entry.frozenAssumptions.length,
  approver: entry.approver,
});

/**
 * The Continuity Ledger — ORBIT's accountability layer.
 *
 *   /network  why exposed   /simulate  what happens
 *   /decide   what to approve   /ledger  what was decided, why, under which
 *   assumptions, and what should be measured afterward.
 *
 * The prototype record shown here is the one /decide wrote to sessionStorage at
 * approval/rejection time. It is client state only. Everything else — the
 * scenario context, the seeded history, the snapshot — comes from network.ts
 * and solve(); nothing is invented at render time.
 */
export default function ContinuityLedger() {
  const solved = useMemo(() => solve(network, baselineScenario), []);
  // The session record is external state (sessionStorage). useDecisionRecord
  // reads it via useSyncExternalStore: the server snapshot is null and the
  // client snapshot is read once storage is available, so there is neither a
  // hydrate-time mismatch nor a setState-in-effect.
  const record = useDecisionRecord();

  const setRationale = useCallback(
    (rationale: string) => {
      if (!record) return;
      saveDecision({ ...record, rationale });
    },
    [record],
  );

  const discard = useCallback(() => {
    clearDecision();
  }, []);

  const seededRows = useMemo(
    () =>
      [...network.ledger]
        .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
        .map((entry) => resolveSeededRow(entry, network.strategyTemplates)),
    [],
  );

  const historyRows: HistoryRow[] = useMemo(() => {
    if (!record) return seededRows;
    return [
      {
        id: record.id,
        timestamp: record.createdAt,
        scenarioLabel: record.scenario.label,
        strategyName: record.proposed.strategyName,
        decision: record.status,
        projectedDtfb: record.proposed.dtfb ?? 0,
        realisedDtfb: null,
        rationale: record.rationale.trim() || '—',
        isPrototype: true,
      },
      ...seededRows,
    ];
  }, [record, seededRows]);

  const snapshotView: SnapshotView | null = useMemo(() => {
    if (record) {
      return {
        source: 'session',
        id: record.id,
        scenarioLabel: record.scenario.label,
        decision: record.proposed.strategyName,
        status: record.status,
        actionCount: record.proposed.actions.length,
        firstBreach: record.proposed.dtfb,
        assumptionCount: record.frozenAssumptions.length,
        rationale: record.rationale,
        approver: null,
      };
    }
    const latest = seededRows[0];
    if (!latest) return null;
    return {
      source: 'seeded',
      id: latest.id,
      scenarioLabel: latest.scenarioLabel,
      decision: latest.strategyName,
      status: latest.decision,
      actionCount: latest.actionCount ?? null,
      firstBreach: latest.projectedDtfb,
      assumptionCount: latest.assumptionCount ?? 0,
      rationale: latest.rationale,
      approver: latest.approver ?? null,
    };
  }, [record, seededRows]);

  const lifecycleStatus: LifecycleStatus = record
    ? record.status === 'approved' || record.status === 'rejected'
      ? record.status
      : 'recommended'
    : 'recommended';

  const decisionStatus: DecisionStatusView = record
    ? { label: record.status.toUpperCase(), strategyName: record.proposed.strategyName }
    : {
        label: 'Recommended',
        strategyName: solved.recommendations[0]?.strategyName ?? null,
      };

  return (
    <OrbitShell
      title="Continuity Ledger"
      links={[
        { href: '/network', label: 'Network & Exposure' },
        { href: '/command', label: 'Command Center' },
        { href: '/simulate', label: 'Scenario Lab' },
        { href: '/decide', label: 'Decision Engine' },
      ]}
    >
      <div className="space-y-12 sm:space-y-16">
        <LedgerHeader
          scenario={baselineScenario}
          solved={solved}
          decisionStatus={decisionStatus}
        />

        <DecisionLifecycle status={lifecycleStatus} amended={record?.amended ?? false} />

        {record ? (
          <DecisionRecordPanel
            record={record}
            rationale={record.rationale}
            onRationaleChange={setRationale}
            onDiscard={discard}
          />
        ) : (
          <section
            aria-labelledby="ledger-empty-heading"
            className="border border-orbit-border bg-orbit-panel px-5 py-8 sm:px-6"
          >
            <h2
              id="ledger-empty-heading"
              className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink"
            >
              No decision recorded this session
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
              Approve or reject a response in the Decision Engine and it appears
              here as a frozen decision record — status, exact actions, projected
              outcome, assumptions and your rationale. The register below shows
              the seeded decision history.
            </p>
            <ol className="mt-4 flex flex-col gap-2 lg:flex-row lg:gap-6">
              {['Review the response at /decide', 'Approve or reject it', 'It lands here as a frozen record'].map(
                (step, i) => (
                  <li key={step} className="flex items-baseline gap-2 text-sm text-orbit-ink-dim">
                    <span className="font-mono text-[11px] text-orbit-amber">{i + 1}</span>
                    {step}
                  </li>
                ),
              )}
            </ol>
          </section>
        )}

        {snapshotView && <DecisionSnapshot view={snapshotView} />}

        <DecisionHistory rows={historyRows} />

        <ReviewLinks hasApproved={record?.status === 'approved'} />

        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint">
          Analysis is temporary. Decisions are accountable. The human decides.
          Illustrative synthetic dataset — not operational data. Prototype
          decision records live in this session&apos;s client state only.
        </footer>
      </div>
    </OrbitShell>
  );
}
