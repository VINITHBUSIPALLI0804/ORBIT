import type { FacilityState, SolvedState } from '@/types/orbit';

type Condition = 'stable' | 'curtailing' | 'breached';

/**
 * Condition labels are a direct reading of the solver's own facility fields:
 * - breached   → breachDay is set (run falls below minimum within horizon)
 * - curtailing → no breach, but curtailmentDay is set (below plan, above minimum)
 * - stable     → neither day is set
 */
const conditionOf = (f: FacilityState): Condition =>
  f.breachDay !== null ? 'breached' : f.curtailmentDay !== null ? 'curtailing' : 'stable';

const conditionMeta: Record<Condition, { label: string; className: string; dot: string }> = {
  stable: {
    label: 'STABLE',
    className: 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green',
    dot: 'bg-orbit-green',
  },
  curtailing: {
    label: 'CURTAILING',
    className: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
    dot: 'bg-orbit-amber',
  },
  breached: {
    label: 'BREACHED',
    className: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
    dot: 'bg-orbit-red',
  },
};

const day = (d: number | null): string => (d === null ? '—' : `Day ${Math.round(d)}`);

const labelClass = 'font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const valueClass = 'mt-0.5 font-mono text-xs tabular-nums text-orbit-ink';

export default function FacilityStatus({ solved }: { solved: SolvedState }) {
  return (
    <section
      aria-labelledby="facility-status-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border pb-3">
        <h2
          id="facility-status-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          FACILITY OPERATIONAL STATUS
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          {solved.facilityStates.length} Refineries Monitored
        </span>
      </div>

      {/* Desktop column header */}
      <div className="mt-4 hidden grid-cols-[minmax(0,1.8fr)_repeat(6,minmax(0,0.8fr))_minmax(0,1fr)] items-center gap-x-3 border-b border-orbit-border pb-2 font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint md:grid">
        <span>Facility</span>
        <span className="text-right">Required</span>
        <span className="text-right">Minimum</span>
        <span className="text-right">Cover</span>
        <span className="text-right">Curtail</span>
        <span className="text-right">Breach</span>
        <span className="text-right">Coverage</span>
        <span className="text-right">Status</span>
      </div>

      <ul className="divide-y divide-orbit-border">
        {solved.facilityStates.map((f) => {
          const meta = conditionMeta[conditionOf(f)];
          return (
            <li key={f.facilityId} className="py-3 transition-colors hover:bg-orbit-panel-raised/50">
              {/* Mobile layout */}
              <div className="md:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-orbit-ink">{f.name}</p>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                      {f.criticality}
                    </span>
                  </div>
                  <span
                    className={[
                      'flex shrink-0 items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]',
                      meta.className,
                    ].join(' ')}
                  >
                    <span className={['h-1.5 w-1.5 rounded-full', meta.dot].join(' ')} aria-hidden="true" />
                    {meta.label}
                  </span>
                </div>
                <dl className="mt-2.5 grid grid-cols-3 gap-x-3 gap-y-2 border-t border-orbit-border/60 pt-2">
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
                    <dd className={`${valueClass} ${f.breachDay !== null ? 'text-orbit-red font-semibold' : ''}`}>
                      {day(f.breachDay)}
                    </dd>
                  </div>
                  <div>
                    <dt className={labelClass}>Coverage</dt>
                    <dd className={valueClass}>{f.coveragePct.toFixed(1)}%</dd>
                  </div>
                </dl>
              </div>

              {/* Desktop row */}
              <div className="hidden grid-cols-[minmax(0,1.8fr)_repeat(6,minmax(0,0.8fr))_minmax(0,1fr)] items-center gap-x-3 text-xs tabular-nums text-orbit-ink md:grid">
                <div>
                  <span className="text-sm font-medium text-orbit-ink block">{f.name}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-orbit-ink-faint">
                    {f.criticality}
                  </span>
                </div>
                <span className="text-right font-mono">{f.requiredRunKbd.toFixed(1)} kbd</span>
                <span className="text-right font-mono text-orbit-ink-dim">{f.minimumRunKbd.toFixed(1)} kbd</span>
                <span className="text-right font-mono">{f.daysOfCover.toFixed(1)}d</span>
                <span className="text-right font-mono text-orbit-ink-dim">{day(f.curtailmentDay)}</span>
                <span className={`text-right font-mono ${f.breachDay !== null ? 'text-orbit-red font-semibold' : 'text-orbit-ink-dim'}`}>
                  {day(f.breachDay)}
                </span>
                <span className="text-right font-mono">{f.coveragePct.toFixed(1)}%</span>
                <div className="flex justify-end">
                  <span
                    className={[
                      'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em]',
                      meta.className,
                    ].join(' ')}
                  >
                    <span className={['h-1 w-1 rounded-full', meta.dot].join(' ')} aria-hidden="true" />
                    {meta.label}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 border-t border-orbit-border pt-3 font-mono text-[10px] leading-relaxed text-orbit-ink-faint">
        STABLE = meets full plan · CURTAILING = below plan, above min · BREACHED = throughput falls below minimum.
      </p>
    </section>
  );
}
