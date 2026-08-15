import type { FacilityState } from '@/types/orbit';

type Status = 'breach' | 'curtailment' | 'healthy';

const statusOf = (f: FacilityState): Status => {
  if (f.breachDay !== null) return 'breach';
  if (f.curtailmentDay !== null) return 'curtailment';
  return 'healthy';
};

const STATUS_LABEL: Record<Status, string> = {
  breach: 'BREACH',
  curtailment: 'CURTAILMENT',
  healthy: 'STABLE',
};

const STATUS_CLASS: Record<Status, string> = {
  breach: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
  curtailment: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
  healthy: 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green',
};

export default function FacilityExposure({
  facilityStates,
}: {
  facilityStates: FacilityState[];
}) {
  return (
    <section aria-labelledby="facility-exposure-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="facility-exposure-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          DOWNSTREAM REFINERY EXPOSURE
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Per-Plant Material Balance
        </span>
      </div>
      <p className="mt-1 max-w-2xl text-xs sm:text-sm text-orbit-ink-dim">
        Individual facility outcomes under 90-day closure. Breach = throughput drops below minimum sustainable; Curtailment = throughput drops below planned run.
      </p>

      <div className="mt-6 overflow-x-auto border border-orbit-border bg-orbit-panel">
        <table className="w-full min-w-[720px] text-xs">
          <thead>
            <tr className="border-b border-orbit-border bg-orbit-panel-raised font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              <th scope="col" className="px-4 py-3 text-left font-normal">Facility</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Status</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Required Run</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Min Run</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Inventory Cover</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Curtailment</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Breach</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border/60">
            {facilityStates.map((f) => {
              const status = statusOf(f);
              return (
                <tr key={f.facilityId} className="transition-colors hover:bg-orbit-panel-raised/50">
                  <td className="px-4 py-3">
                    <span className="text-orbit-ink font-medium">{f.name}</span>
                    <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.08em] text-orbit-ink-faint">
                      {f.criticality}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`inline-block border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] rounded-xs ${STATUS_CLASS[status]}`}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink">
                    {f.requiredRunKbd.toLocaleString()} kbd
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink-dim">
                    {f.minimumRunKbd.toLocaleString()} kbd
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink">
                    {f.daysOfCover.toFixed(1)}d
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink-dim">
                    {f.curtailmentDay !== null ? `Day ${f.curtailmentDay}` : '—'}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono tabular-nums ${f.breachDay !== null ? 'text-orbit-red font-semibold' : 'text-orbit-ink-dim'}`}>
                    {f.breachDay !== null ? `Day ${f.breachDay}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-orbit-ink">
                    {f.coveragePct.toFixed(1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
