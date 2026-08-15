import type { FacilityState, Network, TransitGap } from '@/types/orbit';

type GapStatus = 'covers' | 'partial' | 'no';

const gapStatusOf = (coverDays: number, gap: TransitGap): GapStatus => {
  if (coverDays >= gap.gapEndDay) return 'covers';
  if (coverDays >= gap.gapStartDay) return 'partial';
  return 'no';
};

const GAP_LABEL: Record<GapStatus, string> = {
  covers: 'Covers gap',
  partial: 'Bridges entry only',
  no: 'Empty before gap',
};

const GAP_CLASS: Record<GapStatus, string> = {
  covers: 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green',
  partial: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
  no: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
};

/**
 * Inventory exposure — the buffer between the last pre-disruption arrival and
 * the first replacement barrel. Storage figures are network.ts; cover and the
 * transit gap are the solver's.
 */
export default function InventoryExposure({
  network,
  facilityStates,
  transitGap,
}: {
  network: Network;
  facilityStates: FacilityState[];
  transitGap: TransitGap;
}) {
  const facilityName = (id: string) =>
    network.facilities.find((f) => f.id === id)?.name ?? id;

  return (
    <section aria-labelledby="inventory-exposure-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="inventory-exposure-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Inventory exposure
      </h2>

      <div className="mt-4 border-l-2 border-orbit-amber bg-orbit-panel px-4 py-3 sm:px-5">
        <p className="text-sm leading-relaxed text-orbit-ink-dim">
          Inventory is the buffer between disrupted arrival and replacement
          arrival. The closure dries Hormuz lanes after day{' '}
          {transitGap.disruptedTransitDays.toFixed(1)}; replacement barrels take
          a volume-weighted {transitGap.replacementTransitDays.toFixed(1)} days
          to land. The {transitGap.transitGapDays.toFixed(1)}-day transit gap —
          day {transitGap.gapStartDay.toFixed(1)} to day{' '}
          {transitGap.gapEndDay.toFixed(1)} — is exactly what working inventory
          has to span.
        </p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="px-3 py-2 text-left font-normal">Storage</th>
              <th scope="col" className="px-3 py-2 text-left font-normal">Serves</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Current</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Capacity</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Min operating</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Withheld reserve</th>
            </tr>
          </thead>
          <tbody>
            {network.storageHubs.map((h) => (
              <tr key={h.id} className="border-b border-orbit-border last:border-b-0">
                <td className="px-3 py-2.5 text-orbit-ink">{h.name}</td>
                <td className="px-3 py-2.5 text-orbit-ink-dim">{facilityName(h.facilityId)}</td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                  {h.currentKbbl.toLocaleString()} kbbl
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-faint">
                  {h.capacityKbbl.toLocaleString()} kbbl
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                  {h.minOperatingKbbl.toLocaleString()} kbbl
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-amber">
                  {h.strategicReserveKbbl.toLocaleString()} kbbl
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="px-3 py-2 text-left font-normal">Facility</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Usable cover</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Gap window</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Bridges the gap?</th>
            </tr>
          </thead>
          <tbody>
            {facilityStates.map((f) => {
              const status = gapStatusOf(f.daysOfCover, transitGap);
              return (
                <tr key={f.facilityId} className="border-b border-orbit-border last:border-b-0">
                  <td className="px-3 py-2.5 text-orbit-ink">{f.name}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                    {f.daysOfCover.toFixed(1)} days
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                    day {transitGap.gapStartDay.toFixed(1)} → {transitGap.gapEndDay.toFixed(1)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span
                      className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${GAP_CLASS[status]}`}
                    >
                      {GAP_LABEL[status]}
                    </span>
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
