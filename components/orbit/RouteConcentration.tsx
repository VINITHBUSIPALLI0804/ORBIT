import type { Network } from '@/types/orbit';
import { herfindahl } from '@/lib/calculations';

const CORRIDOR_LABEL = {
  hormuz: 'Hormuz',
  redSea: 'Red Sea',
  capeOfGoodHope: 'Cape',
  suez: 'Suez',
  pipeline: 'Pipeline',
} as const;

/**
 * Route concentration — which lanes carry the volume and which of those the
 * closure kills. Volumes are existing allocations regrouped; no route risk
 * metric is invented.
 */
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
    <section aria-labelledby="route-concentration-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="route-concentration-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Route concentration
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        Lanes ranked by contracted volume. Hormuz lanes stop flowing at day 0;
        cargoes already in passage land for the transit days shown.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="px-3 py-2 text-left font-normal">Route</th>
              <th scope="col" className="px-3 py-2 text-left font-normal">Destination</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Transit</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Volume</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Capacity</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Hormuz</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-orbit-border last:border-b-0">
                <td className="px-3 py-2.5 font-mono text-orbit-ink">{r.lane}</td>
                <td className="px-3 py-2.5 text-orbit-ink-dim">{r.dest}</td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                  {r.transitDays}d
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                  {r.volume.toLocaleString()} kbd
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-faint">
                  {r.capacity.toLocaleString()} kbd
                </td>
                <td className="px-3 py-2.5 text-right">
                  <span
                    className={
                      r.hormuz
                        ? 'font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-red'
                        : 'font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint'
                    }
                  >
                    {r.hormuz ? '● Exposed' : `○ ${CORRIDOR_LABEL[r.corridor]}`}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          HHI {hhi.toFixed(3)}
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          OCI route diversity {solverDiversity.toFixed(1)} / 25
        </p>
      </div>
    </section>
  );
}
