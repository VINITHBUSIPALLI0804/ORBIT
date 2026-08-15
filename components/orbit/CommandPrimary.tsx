import type { SolvedState } from '@/types/orbit';

/**
 * Dominant metric: Days to First Breach.
 * Deliberately the highest visual presence in the Command Center scan.
 */
export default function CommandPrimary({ solved }: { solved: SolvedState }) {
  const breached = solved.daysToFirstBreach !== null;

  return (
    <section
      aria-labelledby="command-primary-heading"
      className="flex flex-1 flex-col justify-between border border-orbit-border bg-orbit-panel p-6 sm:p-7"
    >
      <div>
        <div className="flex items-center justify-between">
          <h2
            id="command-primary-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
          >
            PHYSICAL COUNTDOWN
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Tank Draw Limit
          </span>
        </div>

        <div className="mt-4">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-orbit-ink-dim">
            Days to First Breach
          </p>
          {breached ? (
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-7xl sm:text-8xl lg:text-9xl font-display tracking-tight tabular-nums text-orbit-ink">
                {Math.round(solved.daysToFirstBreach!)}
              </span>
              <span className="font-mono text-lg uppercase tracking-[0.16em] text-orbit-ink-dim">
                DAYS
              </span>
            </div>
          ) : (
            <p className="mt-2 text-4xl sm:text-5xl font-light tracking-tight text-orbit-green">
              No breach within horizon
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 border-t border-orbit-border pt-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
          First Binding Bottleneck
        </p>
        <p className="mt-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-orbit-red">
          {solved.bindingConstraint}
        </p>
      </div>
    </section>
  );
}
