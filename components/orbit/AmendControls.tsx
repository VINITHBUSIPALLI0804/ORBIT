const BTN = {
  primary:
    'border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--orbit-bg)] hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber cursor-pointer',
  secondary:
    'border border-orbit-border-strong px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber cursor-pointer',
  reject:
    'border border-orbit-red/50 bg-orbit-red/10 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-red hover:bg-orbit-red/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-red cursor-pointer',
  ghost:
    'px-4 py-3 font-mono text-xs uppercase tracking-[0.14em] text-orbit-ink-faint hover:text-orbit-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber cursor-pointer',
} as const;

export default function AmendControls({
  mode,
  removedCount,
  onEnterAmend,
  onCancel,
  onReset,
  onApprove,
  onReject,
}: {
  mode: 'view' | 'amend';
  removedCount: number;
  onEnterAmend: () => void;
  onCancel: () => void;
  onReset: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  if (mode === 'view') {
    return (
      <section aria-label="Decision controls" className="border-t border-orbit-border pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-orbit-border bg-orbit-panel p-5 sm:p-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orbit-ink-faint">
              OPERATIONAL AUTHORIZATION
            </p>
            <p className="text-xs sm:text-sm text-orbit-ink-dim mt-0.5">
              Amend to selectively remove actions and re-solve, or directly authorize/reject this response.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button type="button" onClick={onEnterAmend} className={BTN.secondary}>
              Amend Plan
            </button>
            <button type="button" onClick={onApprove} className={BTN.primary}>
              Approve Response →
            </button>
            <button type="button" onClick={onReject} className={BTN.reject}>
              Reject
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Decision controls" className="border-t border-orbit-border pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-orbit-amber/50 bg-orbit-amber-soft p-5 sm:p-6">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
            AMEND & RE-SOLVE MODE
          </p>
          <p className="text-xs sm:text-sm text-orbit-ink-dim mt-0.5">
            {removedCount > 0
              ? `${removedCount} action(s) removed. Numbers reflect real-time solver re-evaluation.`
              : 'Click "Remove Action" above on any step you wish to exclude.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReset}
            disabled={removedCount === 0}
            className={`${BTN.secondary} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            Reset Amendments
          </button>
          <button type="button" onClick={onApprove} className={BTN.primary}>
            {removedCount > 0 ? 'Approve Amended Response →' : 'Approve Response →'}
          </button>
          <button type="button" onClick={onReject} className={BTN.reject}>
            Reject
          </button>
          <button type="button" onClick={onCancel} className={BTN.ghost}>
            Cancel
          </button>
        </div>
      </div>
    </section>
  );
}
