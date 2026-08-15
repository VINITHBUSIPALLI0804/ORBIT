/**
 * Primary outcome: Days to First Breach. The number is never shown without
 * the constraint that produced it, and the survivability state is carried in
 * text as well as color.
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
    <section aria-labelledby="dtfb-heading" className="border-t border-orbit-border pt-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="dtfb-heading"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
          >
            Days to first breach
          </h2>

          {breached ? (
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-7xl font-light tracking-tight text-orbit-ink tabular-nums sm:text-8xl">
                {Math.round(daysToFirstBreach)}
              </span>
              <span className="font-mono text-sm uppercase tracking-[0.12em] text-orbit-ink-dim">
                days
              </span>
            </div>
          ) : (
            <p className="mt-2 text-4xl font-light tracking-tight text-orbit-ink sm:text-5xl">
              No breach within horizon
            </p>
          )}

          <p className="mt-3 max-w-md text-sm text-orbit-ink-dim">{bindingConstraint}</p>
        </div>

        <div
          className={[
            'flex items-center gap-2 self-start rounded-sm border px-3 py-2 sm:self-auto',
            breached ? 'border-orbit-red/40 bg-orbit-red/10' : 'border-orbit-green/40 bg-orbit-green/10',
          ].join(' ')}
        >
          <span
            className={['h-1.5 w-1.5 shrink-0 rounded-full', breached ? 'bg-orbit-red' : 'bg-orbit-green'].join(
              ' ',
            )}
            aria-hidden="true"
          />
          <span
            className={[
              'font-mono text-xs font-medium uppercase tracking-[0.14em]',
              breached ? 'text-orbit-red' : 'text-orbit-green',
            ].join(' ')}
          >
            {breached ? 'First breach detected' : 'Within resilience window'}
          </span>
        </div>
      </div>
    </section>
  );
}
