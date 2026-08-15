import Link from 'next/link';
import { formatUsdM } from '@/components/orbit/format';
import type { SolvedState } from '@/types/orbit';
import type { PrototypeDecisionRecord } from '@/lib/decisionVault';

const labelClass = 'font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const valueClass = 'mt-0.5 font-mono text-base tabular-nums text-orbit-ink';

/**
 * Current response & decision state.
 * Clear separation between unapproved recommendation and approved frozen decisions.
 */
export default function CommandResponse({
  record,
  solved,
}: {
  record: PrototypeDecisionRecord | null;
  solved: SolvedState;
}) {
  const top = solved.recommendations[0];
  const approved = record?.status === 'approved';
  const rejected = record?.status === 'rejected';
  const amended = !!record?.amended;
  const proposed = record?.proposed ?? null;

  const statusChips: Array<{ key: string; label: string; active: boolean; tone: string }> = [
    { key: 'recommended', label: 'RECOMMENDED', active: true, tone: 'border-orbit-amber/50 bg-orbit-amber/10 text-orbit-amber' },
    { key: 'amended', label: 'AMENDED', active: amended, tone: 'border-orbit-amber/50 bg-orbit-amber/10 text-orbit-amber' },
    { key: 'approved', label: 'APPROVED', active: approved, tone: 'border-orbit-green/50 bg-orbit-green/10 text-orbit-green' },
    { key: 'rejected', label: 'REJECTED', active: rejected, tone: 'border-orbit-red/50 bg-orbit-red/10 text-orbit-red' },
  ];

  return (
    <section
      aria-labelledby="current-response-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-orbit-border pb-3">
        <div>
          <h2
            id="current-response-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
          >
            CURRENT STRATEGY RESPONSE
          </h2>
          <span className="font-mono text-[10px] text-orbit-ink-dim">
            Operational Decision State
          </span>
        </div>

        <ul className="flex flex-wrap gap-1.5" aria-label="Decision lifecycle state">
          {statusChips.map((c) => (
            <li
              key={c.key}
              className={[
                'rounded-xs border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em]',
                c.active ? c.tone : 'border-orbit-border text-orbit-ink-faint/60 bg-orbit-bg/40',
              ].join(' ')}
            >
              {c.label}
            </li>
          ))}
        </ul>
      </div>

      {approved && proposed ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-green">
                RESPONSE APPROVED FOR EXECUTION {amended ? '(AMENDED)' : ''}
              </span>
              <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold uppercase tracking-[0.06em] text-orbit-ink">
                {proposed.strategyName}
              </p>
            </div>
            <span className="font-mono text-xs text-orbit-ink-faint">
              {proposed.actions.length} Authorized Actions
            </span>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-orbit-border pt-4">
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-3 rounded-xs">
              <dt className={labelClass}>Projected DTFB</dt>
              <dd className={`${valueClass} text-orbit-green font-semibold`}>
                {proposed.dtfb !== null ? `Day ${Math.round(proposed.dtfb)}` : '—'}
              </dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-3 rounded-xs">
              <dt className={labelClass}>Supply Coverage</dt>
              <dd className={valueClass}>
                {proposed.coveragePct !== null ? `${proposed.coveragePct.toFixed(1)}%` : '—'}
              </dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-3 rounded-xs">
              <dt className={labelClass}>Incremental Cost</dt>
              <dd className={valueClass}>
                {proposed.incrementalCostUsd !== null ? formatUsdM(proposed.incrementalCostUsd) : '—'}
              </dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-3 rounded-xs">
              <dt className={labelClass}>Continuity Gain</dt>
              <dd className={`${valueClass} text-orbit-green`}>
                {proposed.daysGained !== null ? `+${Math.round(proposed.daysGained)} days` : '—'}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-3 border-t border-orbit-border pt-4">
            <Link
              href="/ledger"
              className="border border-orbit-green bg-orbit-green px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-green/90 transition-colors"
            >
              Inspect Frozen Ledger Record →
            </Link>
            <Link
              href="/decide"
              className="border border-orbit-border-strong px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors"
            >
              Re-open in Decision Engine
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-orbit-red" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-red">
              NO RESPONSE APPROVED YET
            </span>
          </div>

          {top && (
            <div className="mt-3 border border-orbit-border/60 bg-orbit-bg/50 p-4 rounded-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-amber">
                  ORBIT RECOMMENDED CANDIDATE
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                  Confidence: {top.confidenceLabel}
                </span>
              </div>
              <p className="mt-1 font-mono text-lg font-semibold uppercase tracking-[0.06em] text-orbit-ink">
                {top.strategyName}
              </p>
              <p className="mt-1 text-xs text-orbit-ink-dim max-w-xl">
                Adds <span className="text-orbit-green font-semibold">+{top.daysGained} days</span> of physical continuity (moves breach to Day {top.resultingDtfb}) at {formatUsdM(top.incrementalCostUsd)}.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3 border-t border-orbit-border pt-4">
            <Link
              href="/decide"
              className="border border-orbit-amber bg-orbit-amber px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-orbit-bg hover:bg-orbit-amber/90 transition-colors"
            >
              Review & Amend Response →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
