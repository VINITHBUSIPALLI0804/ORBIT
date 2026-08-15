import type { SolvedState } from '@/types/orbit';

/**
 * The executive readout: one sentence derived from the solver's own values —
 * DTFB, binding constraint, transit gap and coverage. If the fields can't
 * produce a reliable sentence (no breach), a fallback sentence is used, and
 * the underlying values are always shown as well.
 */
export default function OrbitReadout({ solved }: { solved: SolvedState }) {
  const { daysToFirstBreach, bindingConstraint, transitGap, supplyCoveragePct, horizonDays } = solved;
  const gap = transitGap.transitGapDays.toFixed(1);
  const coverage = supplyCoveragePct.toFixed(1);

  const sentence =
    daysToFirstBreach !== null
      ? `Network remains physically viable for ${Math.round(daysToFirstBreach)} days, but the binding constraint is ${bindingConstraint}. Replacement supply arrives ${gap} days later than the disrupted flow, leaving inventory to bridge the transition; supply coverage stands at ${coverage}%.`
      : `The network holds through the ${horizonDays}-day horizon without a breach. Replacement supply arrives ${gap} days later than the disrupted flow, leaving inventory to bridge the transition; supply coverage stands at ${coverage}%.`;

  return (
    <section
      aria-labelledby="orbit-readout-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <h2
        id="orbit-readout-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Orbit readout
      </h2>
      <p className="mt-3 max-w-4xl text-lg font-light leading-relaxed text-orbit-ink">{sentence}</p>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-orbit-ink-faint">
        {daysToFirstBreach !== null ? `${Math.round(daysToFirstBreach)} days · ` : ''}
        {bindingConstraint} · {gap}-day gap · {coverage}% coverage
      </p>
    </section>
  );
}
