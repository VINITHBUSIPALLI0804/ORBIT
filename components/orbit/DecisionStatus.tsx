/**
 * Terminal state for the prototype decision record: approved or rejected.
 * Everything shown is the value captured at decision time; nothing is
 * persisted. "Resume review" returns to the interaction so the prototype is
 * not a dead end.
 */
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
        : `day ${Math.round(projectedFirstBreach)}`;

  return (
    <section aria-labelledby="decision-status-heading" className="border border-orbit-border bg-orbit-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orbit-border px-5 py-4 sm:px-6">
        <h2
          id="decision-status-heading"
          className={`font-mono text-sm uppercase tracking-[0.18em] ${
            approved ? 'text-orbit-green' : 'text-orbit-red'
          }`}
        >
          {approved ? 'Response approved' : 'Response rejected'}
        </h2>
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

      <div className="px-5 py-5 sm:px-6">
        <p className="text-xl font-medium tracking-tight text-orbit-ink sm:text-2xl">
          {strategyName}
        </p>

        <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
          <div className="bg-orbit-panel px-4 py-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Actions
            </dt>
            <dd className="mt-1 font-mono text-2xl text-orbit-ink tabular-nums">{actionCount}</dd>
          </div>
          <div className="bg-orbit-panel px-4 py-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Amended
            </dt>
            <dd className="mt-1 font-mono text-2xl text-orbit-ink tabular-nums">
              {amended ? 'Yes' : 'No'}
            </dd>
          </div>
          <div className="bg-orbit-panel px-4 py-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Projected first breach
            </dt>
            <dd className="mt-1 font-mono text-2xl text-orbit-ink tabular-nums">{breachLabel}</dd>
          </div>
        </dl>

        <p className="mt-4 max-w-xl text-xs leading-relaxed text-orbit-ink-faint">
          Prototype decision record only. This {outcome} lives in client state
          for this session — nothing has been written, stored or sent.
        </p>

        <button
          type="button"
          onClick={onResume}
          className="mt-5 border border-orbit-border-strong px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
        >
          Resume review
        </button>
      </div>
    </section>
  );
}
