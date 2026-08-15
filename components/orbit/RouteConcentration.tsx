import type { Network } from '@/types/orbit';
import { herfindahl } from '@/lib/calculations';

const CORRIDOR_LABEL = {
  hormuz: 'Hormuz',
  redSea: 'Red Sea',
  capeOfGoodHope: 'Cape',
  suez: 'Suez',
  pipeline: 'Pipeline',
} as const;

export default function RouteConcentration({
  network,
  routeVolumes,
  solverDiversity,
}: {
  network: Network;
  routeVolumes: Map<string, number>;
  solverDiversity: number;
}) {
  const portShort = (id: string) =>
    network.ports.find((p) => p.id === id)?.name.split(' ')[0] ?? id;

  const rows = network.routes
    .map((r) => ({
      id: r.id,
      lane: `${portShort(r.originPortId)} → ${portShort(r.destPortId)}`,
      dest: network.ports.find((p) => p.id === r.destPortId)?.name ?? r.destPortId,
      corridor: r.corridor,
      transitDays: r.transitDays,
      volume: routeVolumes.get(r.id) ?? 0,
      capacity: r.capacityKbd,
      hormuz: r.corridor === 'hormuz',
      status: r.status,
    }))
    .sort((a, b) => b.volume - a.volume);

  const hhi = herfindahl(rows.map((r) => r.volume));

  return (
    <section aria-labelledby="route-concentration-heading" className="border border-orbit-border bg-orbit-panel p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-orbit-border pb-3">
        <h2
          id="route-concentration-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          ROUTE CONCENTRATION
        </h2>
        <span className="font-mono text-[10px] text-orbit-ink-faint">
          {rows.length} Shipping Lanes
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[380px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              <th scope="col" className="pb-2 font-normal">Lane</th>
              <th scope="col" className="pb-2 text-right font-normal">Transit</th>
              <th scope="col" className="pb-2 text-right font-normal">Volume</th>
              <th scope="col" className="pb-2 text-right font-normal">Corridor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border/60">
            {rows.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-orbit-panel-raised/50">
                <td className="py-2.5 pr-2">
                  <span className="font-mono font-medium text-orbit-ink block">{r.lane}</span>
                  <span className="text-[10px] text-orbit-ink-faint">{r.dest}</span>
                </td>
                <td className="py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                  {r.transitDays}d
                </td>
                <td className="py-2.5 text-right font-mono tabular-nums text-orbit-ink font-medium">
                  {r.volume.toLocaleString()} kbd
                </td>
                <td className="py-2.5 text-right">
                  <span
                    className={
                      r.hormuz
                        ? 'font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-orbit-red'
                        : 'font-mono text-[9px] uppercase tracking-[0.08em] text-orbit-ink-faint'
                    }
                  >
                    {r.hormuz ? '● Hormuz' : `○ ${CORRIDOR_LABEL[r.corridor]}`}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-orbit-border pt-3 font-mono text-[10px] text-orbit-ink-faint">
        <span>HERFINDAHL (HHI): <strong className="text-orbit-ink">{hhi.toFixed(3)}</strong></span>
        <span>ROUTE DIVERSITY: <strong className="text-orbit-amber">{solverDiversity.toFixed(1)} / 25</strong></span>
      </div>
    </section>
  );
}
