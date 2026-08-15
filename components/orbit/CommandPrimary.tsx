import type { SolvedState } from '@/types/orbit';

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
            className="text-sm font-semibold text-orbit-amber"
          >
            Physical countdown
          </h2>
          <span className="text-[10px] text-orbit-ink-faint">
            Tank draw limit
          </span>
        </div>

        <div className="mt-4">
          <p className="text-xs text-orbit-ink-dim">
            Days to first breach
          </p>
          {breached ? (
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-7xl sm:text-8xl lg:text-9xl font-display tracking-tight tabular-nums text-orbit-ink">
                {Math.round(solved.daysToFirstBreach!)}
              </span>
              <span className="text-lg text-orbit-ink-dim">
                days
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
        <p className="text-[10px] text-orbit-ink-faint">
          First binding constraint
        </p>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-orbit-red">
          {solved.bindingConstraint}
        </p>
      </div>
    </section>
  );
}
