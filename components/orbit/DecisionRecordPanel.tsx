import type { PrototypeDecisionRecord } from '@/lib/decisionVault';
import { formatUsdM } from '@/components/orbit/format';
import ActionList from '@/components/orbit/ActionList';
import FrozenAssumptions from '@/components/orbit/FrozenAssumptions';
import PlanComparison from '@/components/orbit/PlanComparison';

const toISODate = (iso: string): string => {
  try {
    return new Date(iso).toISOString();
  } catch {
    return iso;
  }
};

/**
 * Frozen Decision Record panel:
 * Exact authorized action set, projected outcome, frozen assumptions, and recorded rationale.
 */
export default function DecisionRecordPanel({
  record,
  rationale,
  onRationaleChange,
  onDiscard,
}: {
  record: PrototypeDecisionRecord;
  rationale: string;
  onRationaleChange: (value: string) => void;
  onDiscard: () => void;
}) {
  const approved = record.status === 'approved';
  const proposed = record.proposed;

  const metrics: Array<{ label: string; value: string; hint?: string }> = [
    {
      label: 'PROJECTED FIRST BREACH',
      value: proposed.dtfb !== null ? `Day ${Math.round(proposed.dtfb)}` : 'No breach in horizon',
    },
    {
      label: 'SUPPLY COVERAGE',
      value: proposed.coveragePct !== null ? `${proposed.coveragePct.toFixed(1)}%` : '—',
    },
    {
      label: 'INCREMENTAL COST',
      value: proposed.incrementalCostUsd !== null ? formatUsdM(proposed.incrementalCostUsd) : '—',
    },
    {
      label: 'CONTINUITY GAIN',
      value: proposed.daysGained !== null ? `+${Math.round(proposed.daysGained)} days` : '—',
    },
    {
      label: 'CONFIDENCE RATING',
      value: proposed.confidenceLabel ?? 'CUSTOM (AMENDED)',
    },
    {
      label: 'AUTHORIZED ACTIONS',
      value: `${proposed.actions.length} STEPS`,
    },
  ];

  return (
    <section
      id="decision-record"
      aria-labelledby="decision-record-heading"
      className="scroll-mt-24 border border-orbit-border bg-orbit-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orbit-border px-5 py-4 sm:px-6 bg-orbit-panel-raised">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="decision-record-heading"
            className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-orbit-ink"
          >
            FROZEN DECISION RECORD
          </h2>
          <span className="border border-orbit-border-strong px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-amber bg-orbit-amber/10">
            PROTOTYPE SESSION STATE
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            {record.id} · {toISODate(record.createdAt).slice(0, 10)}
          </span>
          <button
            type="button"
            onClick={onDiscard}
            className="border border-orbit-border-strong px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint hover:border-orbit-red hover:text-orbit-red transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber cursor-pointer"
          >
            Discard Record
          </button>
        </div>
      </div>

      <div className="px-5 py-6 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-orbit-border pb-6">
          <div>
            <p
              className={`font-mono text-xs font-bold uppercase tracking-[0.18em] ${
                approved ? 'text-orbit-green' : 'text-orbit-red'
              }`}
            >
              {approved ? 'RESPONSE PLAN AUTHORIZED & APPROVED' : 'RESPONSE PLAN REJECTED'}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-orbit-ink">
              {proposed.strategyName}
            </p>
          </div>
          <span
            className={`border px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] rounded-xs ${
              approved
                ? 'border-orbit-green/50 bg-orbit-green/10 text-orbit-green'
                : 'border-orbit-red/50 bg-orbit-red/10 text-orbit-red'
            }`}
          >
            {approved ? 'APPROVED' : 'REJECTED'}
          </span>
        </div>

        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-ink-faint mb-3">
            PROJECTED OUTCOME — AS RECORDED AT DECISION TIME
          </p>
          <dl className="grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3 lg:grid-cols-6">
            {metrics.map((m) => (
              <div key={m.label} className="bg-orbit-panel p-4 flex flex-col justify-between">
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                  {m.label}
                </dt>
                <dd className="mt-2 font-mono text-base font-semibold tabular-nums text-orbit-ink">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {record.amended && (
          <div>
            <PlanComparison original={record.original} proposed={proposed} />
          </div>
        )}

        <div>
          <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-ink-faint">
            EXACT AUTHORIZED ACTION SET — FROZEN IN LEDGER
          </p>
          <ActionList actions={proposed.actions} actionResults={proposed.actionResults} />
        </div>

        <FrozenAssumptions assumptions={record.frozenAssumptions} />

        <div className="border-t border-orbit-border pt-6">
          <label
            htmlFor="decision-rationale"
            className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orbit-amber"
          >
            OFFICIAL DECISION RATIONALE / EXECUTIVE JUSTIFICATION
          </label>
          <textarea
            id="decision-rationale"
            value={rationale}
            onChange={(e) => onRationaleChange(e.target.value)}
            placeholder={approved ? 'Record operational rationale for authorizing this plan...' : 'Record rationale for rejecting this plan...'}
            rows={3}
            className="mt-3 w-full resize-y border border-orbit-border-strong bg-orbit-bg/80 px-4 py-3 font-mono text-xs sm:text-sm leading-relaxed text-orbit-ink placeholder:text-orbit-ink-faint/60 focus:border-orbit-amber focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-orbit-amber"
          />
          <p className="mt-2 text-[10px] text-orbit-ink-faint font-mono">
            Recorded in local session state for this prototype run. Immutable within current session context.
          </p>
        </div>
      </div>
    </section>
  );
}
