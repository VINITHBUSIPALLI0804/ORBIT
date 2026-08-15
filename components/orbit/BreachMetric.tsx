/**
 * Primary outcome: Days to First Breach.
 * The number is never shown without the constraint that produced it,
 * and the survivability state is carried in text as well as color.
 */
export default function BreachMetric({
  daysToFirstBreach,
  bindingConstraint,
}: {
  daysToFirstBreach: number | null;
  bindingConstraint: string;
}) {
  const breached = daysToFirstBreach !== null;

  return (
    <section aria-labelledby="dtfb-heading">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="dtfb-heading"
            className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
          >
            SIMULATED DAYS TO FIRST BREACH
          </h2>

          {breached ? (
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-7xl sm:text-8xl lg:text-9xl font-light tracking-tight text-orbit-ink tabular-nums">
                {Math.round(daysToFirstBreach)}
              </span>
              <span className="font-mono text-base sm:text-lg uppercase tracking-[0.16em] text-orbit-ink-dim">
                DAYS
              </span>
            </div>
          ) : (
            <p className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-orbit-green">
              No breach within horizon
            </p>
          )}

          <div className="mt-3 flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${breached ? 'bg-orbit-red' : 'bg-orbit-green'}`} aria-hidden="true" />
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-orbit-ink">
              {bindingConstraint}
            </p>
          </div>
        </div>

        <div
          role="status"
          className={[
            'flex items-center gap-2 self-start rounded-xs border px-3.5 py-2 sm:self-auto shrink-0',
            breached ? 'border-orbit-red/50 bg-orbit-red/10' : 'border-orbit-green/50 bg-orbit-green/10',
          ].join(' ')}
        >
          <span
            className={['h-2 w-2 shrink-0 rounded-full', breached ? 'bg-orbit-red animate-pulse' : 'bg-orbit-green'].join(
              ' ',
            )}
            aria-hidden="true"
          />
          <span
            className={[
              'font-mono text-xs font-semibold uppercase tracking-[0.14em]',
              breached ? 'text-orbit-red' : 'text-orbit-green',
            ].join(' ')}
          >
            {breached ? 'FIRST BREACH DETECTED' : 'WITHIN RESILIENCE WINDOW'}
          </span>
        </div>
      </div>
    </section>
  );
}
