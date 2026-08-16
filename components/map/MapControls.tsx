'use client';

export default function MapControls({
  onFocusHormuz,
  onToggleInfoBar,
  onRefresh,
  disabled = false,
}: {
  onFocusHormuz: () => void;
  onToggleInfoBar: () => void;
  onRefresh: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="pointer-events-none absolute right-4 top-4 z-20">
      <div className="pointer-events-auto flex flex-col gap-2 border border-orbit-border bg-orbit-glass backdrop-blur-md p-2">
        <button
          type="button"
          onClick={() => !disabled && onFocusHormuz()}
          disabled={disabled}
          aria-disabled={disabled}
          className={`px-3 py-2 text-xs font-mono uppercase tracking-[0.12em] ${disabled ? 'opacity-50 cursor-not-allowed' : 'text-orbit-ink-dim hover:text-orbit-amber'}`}
        >
          Focus Hormuz
        </button>
        <button
          type="button"
          onClick={() => !disabled && onToggleInfoBar()}
          disabled={disabled}
          aria-disabled={disabled}
          className={`px-3 py-2 text-xs font-mono uppercase tracking-[0.12em] ${disabled ? 'opacity-50 cursor-not-allowed' : 'text-orbit-ink-dim hover:text-orbit-amber'}`}
        >
          Toggle Info
        </button>
        <button
          type="button"
          onClick={() => !disabled && onRefresh()}
          disabled={disabled}
          aria-disabled={disabled}
          className={`px-3 py-2 text-xs font-mono uppercase tracking-[0.12em] ${disabled ? 'opacity-50 cursor-not-allowed' : 'text-orbit-ink-dim hover:text-orbit-amber'}`}
        >
          Refresh
        </button>
      </div>
    </div>
  );
}
