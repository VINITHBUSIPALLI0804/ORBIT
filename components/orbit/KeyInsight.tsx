import type { SolvedState } from '@/types/orbit';

/**
 * The screen's one closing insight, generated from the solver's own numbers.
 * The sentence is assembled here but every value is SolvedState — if the
 * numbers change, the insight changes with them. Nothing is authored.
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
      ? `the network first breaks at ${bindingFacility?.name ?? solved.bindingConstraint} on day ${Math.round(solved.daysToFirstBreach)}`
      : 'no facility breaches within the horizon';

  return (
    <section
      aria-labelledby="key-insight-heading"
      className="border border-orbit-amber/40 bg-orbit-amber/5 px-5 py-6 sm:px-8"
    >
      <h2
        id="key-insight-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-amber"
      >
        Key insight
      </h2>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-orbit-ink sm:text-xl">
        Replacement capacity exists — {admissibleKbd.toLocaleString()} kbd of
        alternate barrels is reachable outside the corridor — but{' '}
        {blockedKbd.toLocaleString()} kbd cannot be used because refinery slate
        constraints refuse those grades. Against a{' '}
        {solved.transitGap.transitGapDays.toFixed(1)}-day transit gap,{' '}
        {firstBreach}, leaving a residual shortfall of{' '}
        {solved.volumeShortfallKbd.toFixed(1)} kbd.
      </p>
    </section>
  );
}
