/**
 * The signature metric: Days to First Breach, straight from solve(). The
 * number is the solver's own; if it changes, the homepage changes with it.
 */
export default function SignatureMetric({
  daysToFirstBreach,
  bindingConstraint,
}: {
  daysToFirstBreach: number | null;
  bindingConstraint: string;
}) {
  const breached = daysToFirstBreach !== null;

  return (
    <section aria-labelledby="signature-metric-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="signature-metric-heading"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          SIGNATURE METRIC · PHYSICAL RESILIENCE
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Baseline 90-day corridor closure
        </span>
      </div>

      <div className="mt-4 border border-orbit-border bg-orbit-panel p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-amber">
              DAYS TO FIRST BREACH
            </p>
            <div className="mt-2 flex items-baseline gap-4">
              <span className="text-7xl sm:text-8xl lg:text-9xl font-light tabular-nums tracking-tight text-orbit-ink">
                {breached ? Math.round(daysToFirstBreach!) : '∞'}
              </span>
              <div className="flex flex-col">
                <span className="font-mono text-base uppercase tracking-[0.16em] text-orbit-ink-dim">
                  DAYS
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-orbit-ink-faint">
                  {breached ? 'until tank breach' : 'holds through horizon'}
                </span>
              </div>
            </div>
          </div>

          <div className="max-w-md border-t border-orbit-border lg:border-t-0 lg:border-l lg:pl-6 pt-4 lg:pt-0">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orbit-red" aria-hidden="true" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-red">
                BINDING CONSTRAINT
              </span>
            </div>
            <p className="mt-1.5 font-mono text-sm uppercase tracking-[0.08em] text-orbit-ink">
              {breached ? bindingConstraint : 'Within resilience window'}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">
              The exact physical point where inventory exhausts and refinery throughput
              is forced below sustainable operating rate.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
