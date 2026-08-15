/**
 * Compact ORBIT shell for Stage 2A. Not the full production navigation —
 * that is built when the other screens exist. Just enough chrome to place
 * the Scenario Lab in the product.
 */

export default function OrbitShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-orbit-bg text-orbit-ink">
      <header className="sticky top-0 z-10 border-b border-orbit-border bg-orbit-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-orbit-ink">
              ORBIT
            </span>
            <span className="h-4 w-px bg-orbit-border-strong" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-dim">
              Scenario Lab
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-sm border border-orbit-red/40 bg-orbit-red/10 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-red" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-orbit-red">
              Hormuz · Disrupted
            </span>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
