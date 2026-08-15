import type { SolvedState } from '@/types/orbit';

/**
 * The dominant metric: Days to First Breach, always shown with the constraint
 * that produced it. Deliberately the strongest visual element on the screen.
 */
export default function CommandPrimary({ solved }: { solved: SolvedState }) {
  const breached = solved.daysToFirstBreach !== null;

  return (
    <section
      aria-labelledby="command-primary-heading"
      className="flex flex-col justify-center border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <h2
        id="command-primary-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Days to first breach
      </h2>

      {breached ? (
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-7xl font-light tracking-tight tabular-nums text-orbit-ink sm:text-8xl">
            {Math.round(solved.daysToFirstBreach!)}
          </span>
          <span className="font-mono text-sm uppercase tracking-[0.12em] text-orbit-ink-dim">days</span>
        </div>
      ) : (
        <p className="mt-3 text-4xl font-light tracking-tight text-orbit-ink sm:text-5xl">
          No breach within horizon
        </p>
      )}

      <p className="mt-4 border-t border-orbit-border pt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
        {solved.bindingConstraint}
      </p>
    </section>
  );
}
