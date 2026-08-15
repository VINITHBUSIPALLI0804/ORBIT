'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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

interface DbDecision {
  id: string;
  createdAt: string;
  scenarioLabel: string;
  strategyName: string;
  status: string;
  actionCount: number | null;
  projectedBreach: number | null;
  rationale: string;
  frozenAssumptions: string[] | unknown;
  actionsSnapshot: unknown[];
}

export default function ContinuityLedger() {
  const solved = useMemo(() => solve(network, baselineScenario), []);
  const record = useDecisionRecord();
  const [dbDecisions, setDbDecisions] = useState<DbDecision[]>([]);

  useEffect(() => {
    fetch('/api/decisions')
      .then((res) => (res.ok ? res.json() : { decisions: [] }))
      .then((data) => setDbDecisions(data.decisions ?? []))
      .catch(() => setDbDecisions([]));
  }, []);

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

  const dbRows: HistoryRow[] = useMemo(
    () =>
      dbDecisions.map((d) => ({
        id: d.id,
        timestamp: d.createdAt,
        scenarioLabel: d.scenarioLabel,
        strategyName: d.strategyName,
        decision: d.status as HistoryRow['decision'],
        projectedDtfb: d.projectedBreach ?? 0,
        realisedDtfb: null,
        rationale: d.rationale || '—',
        isPrototype: false,
        actionCount: d.actionCount,
        assumptionCount: Array.isArray(d.frozenAssumptions) ? d.frozenAssumptions.length : 0,
        approver: null,
      })),
    [dbDecisions],
  );

  const historyRows: HistoryRow[] = useMemo(() => {
    const sessionRow = record
      ? [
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
        ]
      : [];
    return [...sessionRow, ...dbRows, ...seededRows];
  }, [record, dbRows, seededRows]);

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
    const latest = historyRows[0];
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
  }, [record, historyRows]);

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
            className="border border-orbit-border bg-orbit-panel p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-orbit-border pb-4">
              <div>
                <h2
                  id="ledger-empty-heading"
                  className="text-sm font-semibold text-orbit-amber"
                >
                  No decision recorded in this session
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-orbit-ink-dim">
                  Review recommendations in the Decision Engine, optionally modify actions, and record your approval.
                </p>
              </div>
              <Link
                href="/decide"
                className="inline-flex items-center justify-center border border-orbit-amber bg-orbit-amber px-5 py-2.5 text-xs font-semibold text-[var(--orbit-bg)] hover:opacity-90 transition-opacity shrink-0"
              >
                Go to Decision Engine
              </Link>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { step: '1', title: 'Review strategy', desc: 'Inspect the recommended response in Decision Engine' },
                { step: '2', title: 'Modify or approve', desc: 'Remove specific actions or authorize the plan' },
                { step: '3', title: 'Record decision', desc: 'Your decision is saved as an auditable record' },
              ].map((s) => (
                <li key={s.step} className="border border-orbit-border/60 bg-orbit-bg/50 p-4 rounded-xs">
                  <span className="text-[10px] font-bold text-orbit-amber">{s.step}</span>
                  <p className="mt-1 text-xs font-medium text-orbit-ink">{s.title}</p>
                  <p className="mt-1 text-xs text-orbit-ink-dim">{s.desc}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {snapshotView && <DecisionSnapshot view={snapshotView} />}

        <DecisionHistory rows={historyRows} />

        <ReviewLinks hasApproved={record?.status === 'approved'} />

        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint space-y-1">
          <p>
            Analysis is temporary. Decisions are accountable. The human operator authorizes every action.
          </p>
          <p>
            Illustrative synthetic dataset — not operational data.
          </p>
        </footer>
      </div>
    </OrbitShell>
  );
}
