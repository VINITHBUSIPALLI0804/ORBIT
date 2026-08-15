import type { SolvedState } from '@/types/orbit';

const labelClass = 'font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const valueClass = 'mt-0.5 font-mono text-sm tabular-nums text-orbit-ink';

/**
 * The binding constraint, explained entirely from the solver's own facility
 * state for the facility that triggers it — no new domain model.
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
      <h2
        id="active-constraint-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Binding constraint
      </h2>

      {facility ? (
        <>
          <p className="mt-3 font-mono text-base uppercase tracking-[0.1em] text-orbit-red sm:text-lg">
            {solved.bindingConstraint}
          </p>
          <p className="mt-2 text-sm text-orbit-ink-dim">
            {facility.name} — the first facility to breach minimum run within
            the {solved.horizonDays}-day horizon.
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-orbit-border pt-4 sm:grid-cols-3">
            <div>
              <dt className={labelClass}>Inventory cover</dt>
              <dd className={valueClass}>{facility.daysOfCover.toFixed(1)} days</dd>
            </div>
            <div>
              <dt className={labelClass}>Required run</dt>
              <dd className={valueClass}>{facility.requiredRunKbd.toFixed(1)} kbd</dd>
            </div>
            <div>
              <dt className={labelClass}>Minimum run</dt>
              <dd className={valueClass}>{facility.minimumRunKbd.toFixed(1)} kbd</dd>
            </div>
            <div>
              <dt className={labelClass}>Breach day</dt>
              <dd className={valueClass}>
                {facility.breachDay !== null ? `day ${Math.round(facility.breachDay)}` : '—'}
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Curtailment day</dt>
              <dd className={valueClass}>
                {facility.curtailmentDay !== null ? `day ${Math.round(facility.curtailmentDay)}` : '—'}
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Coverage</dt>
              <dd className={valueClass}>{facility.coveragePct.toFixed(1)}%</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-3 text-2xl font-light tracking-tight text-orbit-green">
          No breach within horizon
        </p>
      )}
    </section>
  );
}
