import type { FacilityState, Network, TransitGap } from '@/types/orbit';

type GapStatus = 'covers' | 'partial' | 'no';

const gapStatusOf = (coverDays: number, gap: TransitGap): GapStatus => {
  if (coverDays >= gap.gapEndDay) return 'covers';
  if (coverDays >= gap.gapStartDay) return 'partial';
  return 'no';
};

const GAP_LABEL: Record<GapStatus, string> = {
  covers: 'COVERS GAP',
  partial: 'BRIDGES ENTRY ONLY',
  no: 'EXHAUSTS BEFORE GAP',
};

const GAP_CLASS: Record<GapStatus, string> = {
  covers: 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green',
  partial: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
  no: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
};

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
    <section aria-labelledby="inventory-exposure-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="inventory-exposure-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          INVENTORY BUFFER VS TRANSIT GAP
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Working Stocks & Strategic Reserves
        </span>
      </div>

      <div className="mt-4 border-l-3 border-orbit-amber bg-orbit-panel-raised p-4 sm:p-5">
        <p className="text-xs sm:text-sm leading-relaxed text-orbit-ink">
          Disrupted Hormuz flows run dry after Day <span className="font-mono font-semibold text-orbit-amber">{transitGap.disruptedTransitDays.toFixed(1)}</span>. Replacement voyages take <span className="font-mono font-semibold text-orbit-amber">{transitGap.replacementTransitDays.toFixed(1)} days</span> to land.
          The <span className="font-mono font-semibold text-orbit-amber">{transitGap.transitGapDays.toFixed(1)}-day Transit Gap</span> (Day {transitGap.gapStartDay.toFixed(1)} → Day {transitGap.gapEndDay.toFixed(1)}) must be buffered entirely by working tank inventory.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
        {/* Storage Caverns Table */}
        <div className="lg:col-span-7 overflow-x-auto border border-orbit-border bg-orbit-panel">
          <div className="px-4 py-2.5 border-b border-orbit-border bg-orbit-panel-raised">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-ink">
              Storage Caverns & Reserves
            </h3>
          </div>
          <table className="w-full min-w-[480px] text-xs">
            <thead>
              <tr className="border-b border-orbit-border font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                <th scope="col" className="px-3 py-2 text-left font-normal">Storage</th>
                <th scope="col" className="px-3 py-2 text-left font-normal">Serves</th>
                <th scope="col" className="px-3 py-2 text-right font-normal">Current</th>
                <th scope="col" className="px-3 py-2 text-right font-normal">Capacity</th>
                <th scope="col" className="px-3 py-2 text-right font-normal">Strategic Reserve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orbit-border/60">
              {network.storageHubs.map((h) => (
                <tr key={h.id} className="transition-colors hover:bg-orbit-panel-raised/50">
                  <td className="px-3 py-2.5 text-orbit-ink font-medium">{h.name}</td>
                  <td className="px-3 py-2.5 text-orbit-ink-dim">{facilityName(h.facilityId)}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                    {h.currentKbbl.toLocaleString()} kbbl
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-faint">
                    {h.capacityKbbl.toLocaleString()} kbbl
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-amber">
                    {h.strategicReserveKbbl.toLocaleString()} kbbl
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Facility Gap Bridge Table */}
        <div className="lg:col-span-5 overflow-x-auto border border-orbit-border bg-orbit-panel">
          <div className="px-4 py-2.5 border-b border-orbit-border bg-orbit-panel-raised">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-ink">
              Transit Gap Spanning Capability
            </h3>
          </div>
          <table className="w-full min-w-[360px] text-xs">
            <thead>
              <tr className="border-b border-orbit-border font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                <th scope="col" className="px-3 py-2 text-left font-normal">Facility</th>
                <th scope="col" className="px-3 py-2 text-right font-normal">Usable Cover</th>
                <th scope="col" className="px-3 py-2 text-right font-normal">Spans Gap?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orbit-border/60">
              {facilityStates.map((f) => {
                const status = gapStatusOf(f.daysOfCover, transitGap);
                return (
                  <tr key={f.facilityId} className="transition-colors hover:bg-orbit-panel-raised/50">
                    <td className="px-3 py-2.5 text-orbit-ink font-medium">{f.name}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                      {f.daysOfCover.toFixed(1)} days
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <span
                        className={`inline-block border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] rounded-xs ${GAP_CLASS[status]}`}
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
      </div>
    </section>
  );
}
