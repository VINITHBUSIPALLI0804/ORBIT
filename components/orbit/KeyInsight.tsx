import type { SolvedState } from '@/types/orbit';

/**
 * Key structural insight synthesized directly from SolvedState numbers.
 */
export default function KeyInsight({
  solved,
  blockedKbd,
  admissibleKbd,
}: {
  solved: SolvedState;
  blockedKbd: number;
  admissibleKbd: number;
}) {
  const bindingFacility = solved.bindingFacilityId
    ? solved.facilityStates.find((f) => f.facilityId === solved.bindingFacilityId)
    : undefined;

  const firstBreach =
    solved.daysToFirstBreach !== null
      ? `the network first breaches minimum sustainable throughput at ${bindingFacility?.name ?? solved.bindingConstraint} on Day ${Math.round(solved.daysToFirstBreach)}`
      : 'no facility breaches within the horizon';

  return (
    <section
      aria-labelledby="key-insight-heading"
      className="border border-orbit-border bg-orbit-panel-raised p-6 sm:p-8 border-l-3 border-l-orbit-amber"
    >
      <div className="flex items-center justify-between">
        <h2
          id="key-insight-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
        >
          STRUCTURAL NETWORK SYNTHESIS
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Key Insight
        </span>
      </div>
      <p className="mt-4 max-w-4xl text-base sm:text-lg font-light leading-relaxed text-orbit-ink">
        Replacement crude exists globally — <strong className="font-medium text-orbit-green">{admissibleKbd.toLocaleString()} kbd</strong> of
        alternative barrels is reachable outside the corridor — but <strong className="font-medium text-orbit-red">{blockedKbd.toLocaleString()} kbd</strong> cannot
        be processed because refinery metallurgical envelopes refuse those grades.
        Against a <strong className="font-medium text-orbit-amber">{solved.transitGap.transitGapDays.toFixed(1)}-day Transit Gap</strong>, {firstBreach}, leaving
        a residual volume shortfall of <strong className="font-medium text-orbit-ink">{solved.volumeShortfallKbd.toFixed(1)} kbd</strong>.
      </p>
    </section>
  );
}
