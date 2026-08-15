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
  return (
    <section aria-labelledby="signature-metric-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="signature-metric-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Signature metric
      </h2>

      <div className="mt-4 border border-orbit-border bg-orbit-panel px-6 py-8 sm:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint">
          Days to first breach
        </p>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-7xl font-medium tabular-nums tracking-tight text-orbit-ink">
            {daysToFirstBreach !== null ? Math.round(daysToFirstBreach) : '∞'}
          </span>
          <span className="font-mono text-sm uppercase tracking-[0.14em] text-orbit-ink-faint">
            {daysToFirstBreach !== null ? 'days' : 'no breach in horizon'}
          </span>
        </div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-orbit-red">
          {daysToFirstBreach !== null ? bindingConstraint : 'Holds through the horizon'}
        </p>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
          How long the network can physically sustain the disruption before
          crossing its minimum sustainable run threshold.
        </p>
      </div>
    </section>
  );
}
