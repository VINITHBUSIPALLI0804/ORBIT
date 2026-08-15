export default function DecisionStatus({
  outcome,
  strategyName,
  actionCount,
  projectedFirstBreach,
  amended,
  onResume,
}: {
  outcome: 'approved' | 'rejected';
  strategyName: string;
  actionCount: number;
  projectedFirstBreach: number | null;
  amended: boolean;
  onResume: () => void;
}) {
  const approved = outcome === 'approved';
  const breachLabel =
    !approved
      ? '—'
      : projectedFirstBreach === null
        ? 'No breach within horizon'
        : `Day ${Math.round(projectedFirstBreach)}`;

  return (
    <section
      aria-labelledby="decision-status-heading"
      className={`border p-6 sm:p-8 ${
        approved
          ? 'border-orbit-green bg-orbit-green-soft border-l-4 border-l-orbit-green'
          : 'border-orbit-red bg-orbit-red-soft border-l-4 border-l-orbit-red'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orbit-border pb-4">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${approved ? 'bg-orbit-green' : 'bg-orbit-red'}`}
            aria-hidden="true"
          />
          <h2
            id="decision-status-heading"
            className={`font-mono text-sm font-semibold uppercase tracking-[0.18em] ${
              approved ? 'text-orbit-green' : 'text-orbit-red'
            }`}
          >
            {approved ? 'RESPONSE AUTHORIZED · LEDGER FROZEN' : 'RESPONSE REJECTED · RECORDED'}
          </h2>
        </div>
        <span
          className={`orbit-badge ${approved ? 'orbit-badge-green' : 'orbit-badge-red'} text-[11px]`}
        >
          {approved ? 'APPROVED' : 'REJECTED'}
        </span>
      </div>

      <div className="mt-6">
        <p className="font-display text-3xl text-orbit-ink sm:text-4xl">{strategyName}</p>

        <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
          <div className="bg-orbit-panel-raised p-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Authorized actions
            </dt>
            <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-orbit-ink">
              {actionCount}
            </dd>
          </div>
          <div className="bg-orbit-panel-raised p-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Amended
            </dt>
            <dd className="mt-1 font-mono text-2xl font-semibold text-orbit-ink">
              {amended ? 'YES' : 'NO'}
            </dd>
          </div>
          <div className="bg-orbit-panel-raised p-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Projected first breach
            </dt>
            <dd
              className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
                approved ? 'text-orbit-green' : 'text-orbit-ink-dim'
              }`}
            >
              {breachLabel}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-orbit-ink-faint">
          Prototype decision record frozen in client session state. Continuity Ledger holds the
          audit trail.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onResume}
            className="cursor-pointer border border-orbit-border-strong px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-orbit-ink transition-colors hover:border-orbit-amber hover:text-orbit-amber"
          >
            ← Modify / Re-open Review
          </button>
        </div>
      </div>
    </section>
  );
}
