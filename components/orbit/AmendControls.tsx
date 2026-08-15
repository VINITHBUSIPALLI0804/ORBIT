const BTN = {
  primary:
    'border border-orbit-amber bg-orbit-amber px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-orbit-bg hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber',
  secondary:
    'border border-orbit-border-strong px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber',
  reject:
    'border border-orbit-border-strong px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-orbit-red hover:border-orbit-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-red',
  ghost:
    'px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-orbit-ink-faint hover:text-orbit-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber',
} as const;

/**
 * The decision controls. View mode offers Amend / Approve / Reject; amend mode
 * offers Reset / Approve (labelled amended when a change exists) / Reject /
 * Cancel. Approval and rejection are pure client state for this prototype.
 */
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
      <section aria-label="Decision controls" className="space-y-3 border-t border-orbit-border pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onEnterAmend} className={BTN.secondary}>
            Amend response
          </button>
          <button type="button" onClick={onApprove} className={BTN.primary}>
            Approve response
          </button>
          <button type="button" onClick={onReject} className={BTN.reject}>
            Reject
          </button>
        </div>
        <p className="max-w-xl text-xs leading-relaxed text-orbit-ink-faint">
          Amend lets you remove actions from this plan. ORBIT re-solves the
          amended set and shows the consequence before you decide.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Decision controls" className="space-y-3 border-t border-orbit-border pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onReset}
          disabled={removedCount === 0}
          className={`${BTN.secondary} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          Reset amendments
        </button>
        <button type="button" onClick={onApprove} className={BTN.primary}>
          {removedCount > 0 ? 'Approve amended response' : 'Approve response'}
        </button>
        <button type="button" onClick={onReject} className={BTN.reject}>
          Reject
        </button>
        <button type="button" onClick={onCancel} className={BTN.ghost}>
          Cancel
        </button>
      </div>
      <p className="max-w-xl text-xs leading-relaxed text-orbit-ink-faint">
        Approving records this response as a prototype decision record in client
        state only — nothing is persisted.
      </p>
    </section>
  );
}
