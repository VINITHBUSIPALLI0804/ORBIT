import type { SolvedState } from '@/types/orbit';

/**
 * Executive synthesis readout: one clear deterministic summary sentence
 * derived directly from SolvedState.
 */
export default function OrbitReadout({ solved }: { solved: SolvedState }) {
  const { daysToFirstBreach, bindingConstraint, transitGap, supplyCoveragePct, horizonDays } = solved;
  const gap = transitGap.transitGapDays.toFixed(1);
  const coverage = supplyCoveragePct.toFixed(1);

  const sentence =
    daysToFirstBreach !== null
      ? `Network remains physically viable for ${Math.round(daysToFirstBreach)} days before breaching minimum throughput at ${bindingConstraint}. Replacement voyages arrive ${gap} days later than disrupted corridor flows, leaving inventory to bridge the deficit; overall supply coverage stands at ${coverage}%.`
      : `The network holds through the entire ${horizonDays}-day horizon without tank breach. Replacement supply arrives ${gap} days later than disrupted flow; supply coverage stands at ${coverage}%.`;

  return (
    <section
      aria-labelledby="orbit-readout-heading"
      className="border border-orbit-border bg-orbit-panel-raised p-5 sm:p-7 border-l-3 border-l-orbit-amber"
    >
      <div className="flex items-center justify-between">
        <h2
          id="orbit-readout-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
        >
          EXECUTIVE SITUATION READOUT
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Deterministic Engine Synthesis
        </span>
      </div>
      <p className="mt-3 max-w-4xl text-base sm:text-lg font-light leading-relaxed text-orbit-ink">
        {sentence}
      </p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint border-t border-orbit-border/60 pt-3">
        <span>{daysToFirstBreach !== null ? `Day ${Math.round(daysToFirstBreach)} First Breach` : 'No Breach'}</span>
        <span>·</span>
        <span>{bindingConstraint}</span>
        <span>·</span>
        <span>{gap}-Day Transit Gap</span>
        <span>·</span>
        <span>{coverage}% Coverage</span>
      </div>
    </section>
  );
}
