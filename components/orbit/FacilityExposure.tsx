import type { FacilityState } from '@/types/orbit';

type Status = 'breach' | 'curtailment' | 'healthy';

const statusOf = (f: FacilityState): Status => {
  if (f.breachDay !== null) return 'breach';
  if (f.curtailmentDay !== null) return 'curtailment';
  return 'healthy';
};

const STATUS_LABEL: Record<Status, string> = {
  breach: 'Breach',
  curtailment: 'Curtailment',
  healthy: 'Healthy',
};

const STATUS_CLASS: Record<Status, string> = {
  breach: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
  curtailment: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
  healthy: 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green',
};

/**
 * Facility exposure — solve()'s own per-plant state, verbatim. Status is the
 * solver's classification (breach = run below minimum; curtailment = run below
 * plan; healthy = nothing touched), never a UI threshold.
 */
export default function FacilityExposure({
  facilityStates,
}: {
  facilityStates: FacilityState[];
}) {
  return (
    <section aria-labelledby="facility-exposure-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="facility-exposure-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Facility exposure
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        The solver&apos;s per-plant outcome under the 90-day closure. Breach =
        run falls below minimum sustainable; curtailment = run falls below plan.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[680px] border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="px-3 py-2 text-left font-normal">Facility</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Status</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Required run</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Min run</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Inventory cover</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Curtailment</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Breach</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Coverage</th>
            </tr>
          </thead>
          <tbody>
            {facilityStates.map((f) => {
              const status = statusOf(f);
              return (
                <tr key={f.facilityId} className="border-b border-orbit-border last:border-b-0">
                  <td className="px-3 py-2.5">
                    <span className="text-orbit-ink">{f.name}</span>
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
                      {f.criticality}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span
                      className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${STATUS_CLASS[status]}`}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                    {f.requiredRunKbd.toLocaleString()} kbd
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                    {f.minimumRunKbd.toLocaleString()} kbd
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                    {f.daysOfCover.toFixed(1)}d
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                    {f.curtailmentDay !== null ? `day ${f.curtailmentDay}` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-red">
                    {f.breachDay !== null ? `day ${f.breachDay}` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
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
