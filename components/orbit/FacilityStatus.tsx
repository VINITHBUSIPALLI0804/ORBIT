import type { FacilityState, SolvedState } from '@/types/orbit';

type Condition = 'stable' | 'curtailing' | 'breached';

/**
 * Condition labels are a direct reading of the solver's own facility fields —
 * no thresholds are invented here:
 *   - breached   → breachDay is set (run falls below minimum within horizon)
 *   - curtailing → no breach, but curtailmentDay is set (below plan, above minimum)
 *   - stable     → neither day is set
 */
const conditionOf = (f: FacilityState): Condition =>
  f.breachDay !== null ? 'breached' : f.curtailmentDay !== null ? 'curtailing' : 'stable';

const conditionMeta: Record<Condition, { label: string; className: string; dot: string }> = {
  stable: {
    label: 'Stable',
    className: 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green',
    dot: 'bg-orbit-green',
  },
  curtailing: {
    label: 'Curtailing',
    className: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
    dot: 'bg-orbit-amber',
  },
  breached: {
    label: 'Breached',
    className: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
    dot: 'bg-orbit-red',
  },
};

const day = (d: number | null): string => (d === null ? '—' : `day ${Math.round(d)}`);

const labelClass = 'font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const valueClass = 'mt-0.5 text-sm tabular-nums text-orbit-ink';

export default function FacilityStatus({ solved }: { solved: SolvedState }) {
  return (
    <section
      aria-labelledby="facility-status-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <h2
        id="facility-status-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Facility status
      </h2>

      {/* Desktop column header */}
      <div className="mt-4 hidden grid-cols-[minmax(0,1.6fr)_repeat(6,minmax(0,0.8fr))_auto] items-center gap-x-3 border-b border-orbit-border pb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint md:grid">
        <span>Facility</span>
        <span>Required</span>
        <span>Minimum</span>
        <span>Cover</span>
        <span>Curtail</span>
        <span>Breach</span>
        <span>Coverage</span>
        <span className="sr-only">Status</span>
      </div>

      <ul className="divide-y divide-orbit-border">
        {solved.facilityStates.map((f) => {
          const meta = conditionMeta[conditionOf(f)];
          return (
            <li key={f.facilityId} className="py-3">
              {/* Mobile layout: name + status, then 3x2 metric grid */}
              <div className="md:hidden">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-orbit-ink">{f.name}</p>
                  <span
                    className={[
                      'flex shrink-0 items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em]',
                      meta.className,
                    ].join(' ')}
                  >
                    <span className={['h-1 w-1 rounded-full', meta.dot].join(' ')} aria-hidden="true" />
                    {meta.label}
                  </span>
                </div>
                <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2">
                  <div>
                    <dt className={labelClass}>Required</dt>
                    <dd className={valueClass}>{f.requiredRunKbd.toFixed(1)} kbd</dd>
                  </div>
                  <div>
                    <dt className={labelClass}>Minimum</dt>
                    <dd className={valueClass}>{f.minimumRunKbd.toFixed(1)} kbd</dd>
                  </div>
                  <div>
                    <dt className={labelClass}>Cover</dt>
                    <dd className={valueClass}>{f.daysOfCover.toFixed(1)}d</dd>
                  </div>
                  <div>
                    <dt className={labelClass}>Curtail</dt>
                    <dd className={valueClass}>{day(f.curtailmentDay)}</dd>
                  </div>
                  <div>
                    <dt className={labelClass}>Breach</dt>
                    <dd className={valueClass}>{day(f.breachDay)}</dd>
                  </div>
                  <div>
                    <dt className={labelClass}>Coverage</dt>
                    <dd className={valueClass}>{f.coveragePct.toFixed(1)}%</dd>
                  </div>
                </dl>
              </div>

              {/* Desktop row */}
              <div className="hidden grid-cols-[minmax(0,1.6fr)_repeat(6,minmax(0,0.8fr))_auto] items-center gap-x-3 text-sm tabular-nums text-orbit-ink md:grid">
                <span className="text-sm font-medium text-orbit-ink">{f.name}</span>
                <span>{f.requiredRunKbd.toFixed(1)}</span>
                <span>{f.minimumRunKbd.toFixed(1)}</span>
                <span>{f.daysOfCover.toFixed(1)}d</span>
                <span>{day(f.curtailmentDay)}</span>
                <span>{day(f.breachDay)}</span>
                <span>{f.coveragePct.toFixed(1)}%</span>
                <span
                  className={[
                    'flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em]',
                    meta.className,
                  ].join(' ')}
                >
                  <span className={['h-1 w-1 rounded-full', meta.dot].join(' ')} aria-hidden="true" />
                  {meta.label}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 border-t border-orbit-border pt-3 text-[11px] leading-relaxed text-orbit-ink-faint">
        Stable = meets plan · Curtailing = below plan, above minimum · Breached
        = run falls below minimum within the {solved.horizonDays}-day horizon.
      </p>
    </section>
  );
}
