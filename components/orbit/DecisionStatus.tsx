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
      className={`border bg-orbit-panel p-6 sm:p-8 ${
        approved ? 'border-orbit-green/50 border-l-4 border-l-orbit-green' : 'border-orbit-red/50 border-l-4 border-l-orbit-red'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orbit-border pb-4">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${approved ? 'bg-orbit-green' : 'bg-orbit-red'}`} aria-hidden="true" />
          <h2
            id="decision-status-heading"
            className={`font-mono text-sm font-semibold uppercase tracking-[0.18em] ${
              approved ? 'text-orbit-green' : 'text-orbit-red'
            }`}
          >
            {approved ? 'RESPONSE PLAN AUTHORIZED & RECORDED' : 'RESPONSE PLAN REJECTED'}
          </h2>
        </div>
        <span
          className={`border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] rounded-xs ${
            approved
              ? 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green'
              : 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red'
          }`}
        >
          {approved ? 'APPROVED' : 'REJECTED'}
        </span>
      </div>

      <div className="mt-6">
        <p className="font-mono text-2xl sm:text-3xl font-semibold uppercase tracking-[0.06em] text-orbit-ink">
          {strategyName}
        </p>

        <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
          <div className="bg-orbit-panel-raised p-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Authorized Actions
            </dt>
            <dd className="mt-1 font-mono text-2xl text-orbit-ink tabular-nums font-semibold">
              {actionCount}
            </dd>
          </div>
          <div className="bg-orbit-panel-raised p-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Amended Status
            </dt>
            <dd className="mt-1 font-mono text-2xl text-orbit-ink tabular-nums font-semibold">
              {amended ? 'YES (CUSTOM)' : 'NO (STANDARD)'}
            </dd>
          </div>
          <div className="bg-orbit-panel-raised p-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Projected First Breach
            </dt>
            <dd className={`mt-1 font-mono text-2xl tabular-nums font-semibold ${approved ? 'text-orbit-green' : 'text-orbit-ink-dim'}`}>
              {breachLabel}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-orbit-ink-faint">
          Prototype decision record frozen in client session state. Recorded to the Continuity Ledger for executive audit.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onResume}
            className="border border-orbit-border-strong px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber cursor-pointer"
          >
            ← Modify / Re-open Review
          </button>
        </div>
      </div>
    </section>
  );
}
