'use client';

import { useCallback, useMemo } from 'react';
import Link from 'next/link';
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
 * Continuity Ledger — "What did we decide?"
 *
 * The authoritative accountability layer:
 * what was decided, why, under which assumptions, and projected vs realised outcomes.
 */
export default function ContinuityLedger() {
  const solved = useMemo(() => solve(network, baselineScenario), []);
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
        label: 'RECOMMENDED (PENDING REVIEW)',
        strategyName: solved.recommendations[0]?.strategyName ?? null,
      };

  return (
    <OrbitShell
      title="Continuity Ledger"
      scenarioContext="Audit Registry"
    >
      <div className="space-y-12 sm:space-y-16">
        {/* MASTHEAD HEADER */}
        <LedgerHeader
          scenario={baselineScenario}
          solved={solved}
          decisionStatus={decisionStatus}
        />

        {/* DECISION LIFECYCLE PROGRESSION */}
        <DecisionLifecycle status={lifecycleStatus} amended={record?.amended ?? false} />

        {/* CURRENT SESSION FROZEN RECORD OR EMPTY CTA */}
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
            className="border border-orbit-border bg-orbit-panel p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-orbit-border pb-4">
              <div>
                <h2
                  id="ledger-empty-heading"
                  className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-amber"
                >
                  NO DECISION RECORDED IN THIS SESSION
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-orbit-ink-dim">
                  Review recommendations in the Decision Engine, optionally amend actions, and record approval.
                </p>
              </div>
              <Link
                href="/decide"
                className="inline-flex items-center justify-center border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--orbit-bg)] hover:opacity-90 transition-opacity shrink-0"
              >
                Go to Decision Engine →
              </Link>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { step: '01', title: 'Review Strategy', desc: 'Inspect ranked response at /decide' },
                { step: '02', title: 'Amend or Approve', desc: 'Selectively remove actions or authorize' },
                { step: '03', title: 'Immutable Audit', desc: 'Decision freezes here as audit trail' },
              ].map((s) => (
                <li key={s.step} className="border border-orbit-border/60 bg-orbit-bg/50 p-4 rounded-xs">
                  <span className="font-mono text-[10px] font-bold text-orbit-amber">{s.step}</span>
                  <p className="mt-1 font-mono text-xs font-semibold uppercase text-orbit-ink">{s.title}</p>
                  <p className="mt-1 text-xs text-orbit-ink-dim">{s.desc}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* DECISION SNAPSHOT CARD */}
        {snapshotView && <DecisionSnapshot view={snapshotView} />}

        {/* DECISION HISTORY REGISTER TABLE */}
        <DecisionHistory rows={historyRows} />

        {/* REVIEW EXITS */}
        <ReviewLinks hasApproved={record?.status === 'approved'} />

        {/* DATA HONESTY FOOTER */}
        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint space-y-1">
          <p>
            Analysis is temporary. Decisions are accountable. The human operator authorizes every action.
          </p>
          <p>
            Illustrative synthetic dataset — not operational data. Prototype decision records live in client session state only.
          </p>
        </footer>
      </div>
    </OrbitShell>
  );
}
