import type { SolvedState } from '@/types/orbit';

const labelClass = 'font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const valueClass = 'mt-0.5 font-mono text-sm tabular-nums text-orbit-ink';

/**
 * Binding constraint details explained directly from solver's facility state.
 */
export default function ActiveConstraint({ solved }: { solved: SolvedState }) {
  const facility = solved.bindingFacilityId
    ? solved.facilityStates.find((f) => f.facilityId === solved.bindingFacilityId)
    : undefined;

  return (
    <section
      aria-labelledby="active-constraint-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-orbit-border pb-3">
        <h2
          id="active-constraint-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-red"
        >
          ACTIVE BINDING BOTTLENECK
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          First System Failure
        </span>
      </div>

      {facility ? (
        <>
          <div className="mt-4">
            <p className="font-mono text-base font-semibold uppercase tracking-[0.08em] text-orbit-red">
              {solved.bindingConstraint}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-orbit-ink-dim">
              {facility.name} exhausts working inventory and breaches minimum sustainable
              processing rate first at Day {Math.round(facility.breachDay ?? 0)}.
            </p>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-orbit-border pt-4 sm:grid-cols-3">
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
              <dt className={labelClass}>Inventory Cover</dt>
              <dd className={valueClass}>{facility.daysOfCover.toFixed(1)} days</dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
              <dt className={labelClass}>Required Run</dt>
              <dd className={valueClass}>{facility.requiredRunKbd.toFixed(1)} kbd</dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
              <dt className={labelClass}>Minimum Run</dt>
              <dd className={valueClass}>{facility.minimumRunKbd.toFixed(1)} kbd</dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
              <dt className={labelClass}>Breach Day</dt>
              <dd className={`${valueClass} font-semibold text-orbit-red`}>
                {facility.breachDay !== null ? `Day ${Math.round(facility.breachDay)}` : '—'}
              </dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
              <dt className={labelClass}>Curtailment Day</dt>
              <dd className={valueClass}>
                {facility.curtailmentDay !== null ? `Day ${Math.round(facility.curtailmentDay)}` : '—'}
              </dd>
            </div>
            <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
              <dt className={labelClass}>Supply Coverage</dt>
              <dd className={valueClass}>{facility.coveragePct.toFixed(1)}%</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-4 font-mono text-sm uppercase text-orbit-green">
          No facility breach detected within the {solved.horizonDays}-day horizon.
        </p>
      )}
    </section>
  );
}
