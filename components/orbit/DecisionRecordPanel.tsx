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
 * The frozen decision record: what was approved or rejected, the exact action
 * set, the projected outcome, the assumptions it rests on, and the recorded
 * rationale. Prototype/client state only — nothing is persisted server-side.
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
      label: 'First breach',
      value: proposed.dtfb !== null ? `day ${Math.round(proposed.dtfb)}` : 'No breach in horizon',
    },
    {
      label: 'Coverage',
      value: proposed.coveragePct !== null ? `${proposed.coveragePct.toFixed(1)}%` : '—',
    },
    {
      label: 'Incremental cost',
      value: proposed.incrementalCostUsd !== null ? formatUsdM(proposed.incrementalCostUsd) : '—',
    },
    {
      label: 'Days gained',
      value: proposed.daysGained !== null ? `+${Math.round(proposed.daysGained)}` : '—',
    },
    {
      label: 'Confidence',
      value: proposed.confidenceLabel ?? '—',
    },
    {
      label: 'Actions',
      value: `${proposed.actions.length}`,
    },
  ];

  return (
    <section
      id="decision-record"
      aria-labelledby="decision-record-heading"
      className="scroll-mt-24 border border-orbit-border bg-orbit-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orbit-border px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="decision-record-heading"
            className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink"
          >
            Decision record
          </h2>
          <span className="border border-orbit-border-strong px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Prototype · this session
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            {record.id} · {toISODate(record.createdAt).slice(0, 10)}
          </span>
          <button
            type="button"
            onClick={onDiscard}
            className="border border-orbit-border-strong px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint hover:border-orbit-red hover:text-orbit-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            Discard session record
          </button>
        </div>
      </div>

      <div className="px-5 py-6 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p
              className={`font-mono text-xs font-semibold uppercase tracking-[0.18em] ${
                approved ? 'text-orbit-green' : 'text-orbit-red'
              }`}
            >
              {approved ? 'Approved' : 'Rejected'}
            </p>
            <p className="mt-1.5 text-3xl font-medium tracking-tight text-orbit-ink sm:text-4xl">
              {proposed.strategyName}
            </p>
          </div>
          <span
            className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${
              approved
                ? 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green'
                : 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red'
            }`}
          >
            {approved ? 'Approved' : 'Rejected'}
          </span>
        </div>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
          {approved
            ? 'The response was approved for execution and is recorded here as a decision.'
            : 'The response was turned down. It stays in the ledger as considered and rejected.'}
        </p>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
          Projected outcome — as submitted
        </p>
        <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3 lg:grid-cols-6">
          {metrics.map((m) => (
            <div key={m.label} className="bg-orbit-panel px-4 py-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                {m.label}
              </dt>
              <dd className="mt-1 flex items-baseline gap-1 text-lg font-medium tabular-nums tracking-tight text-orbit-ink">
                {m.value}
                {m.hint && <span className="text-xs text-orbit-ink-faint">{m.hint}</span>}
              </dd>
            </div>
          ))}
        </dl>

        {record.amended && (
          <div className="mt-8">
            <PlanComparison original={record.original} proposed={proposed} />
          </div>
        )}

        <div className="mt-8 space-y-8">
          <div>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint">
              Exact action set — frozen in this record
            </p>
            <ActionList actions={proposed.actions} actionResults={proposed.actionResults} />
          </div>

          <FrozenAssumptions assumptions={record.frozenAssumptions} />

          <div>
            <label
              htmlFor="decision-rationale"
              className="block font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
            >
              Decision rationale
            </label>
            <textarea
              id="decision-rationale"
              value={rationale}
              onChange={(e) => onRationaleChange(e.target.value)}
              placeholder={approved ? 'Why was this response approved?' : 'Why was this response rejected?'}
              rows={3}
              className="mt-3 w-full resize-y border border-orbit-border-strong bg-orbit-bg px-4 py-3 text-sm leading-relaxed text-orbit-ink placeholder:text-orbit-ink-faint focus:border-orbit-amber focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-orbit-amber"
            />
            <p className="mt-2 text-xs leading-relaxed text-orbit-ink-faint">
              Recorded on the client-side decision record for this session. It is
              not written to a database or sent anywhere.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
