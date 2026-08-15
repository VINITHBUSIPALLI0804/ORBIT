import type { Network } from '@/types/orbit';
import { herfindahl } from '@/lib/calculations';

export default function SupplierConcentration({
  network,
  supplierVolumes,
  totalAllocated,
  solverDiversity,
}: {
  network: Network;
  supplierVolumes: Map<string, number>;
  totalAllocated: number;
  solverDiversity: number;
}) {
  const rows = network.suppliers
    .map((s) => {
      const volume = supplierVolumes.get(s.id) ?? 0;
      return {
        id: s.id,
        name: s.name,
        grade: s.grade,
        volume,
        share: totalAllocated > 0 ? (volume / totalAllocated) * 100 : 0,
        hormuz: s.corridor === 'hormuz',
        contractType: s.contractType,
      };
    })
    .sort((a, b) => b.volume - a.volume);

  const hhi = herfindahl(rows.map((r) => r.volume));

  return (
    <section aria-labelledby="supplier-concentration-heading" className="border border-orbit-border bg-orbit-panel p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-orbit-border pb-3">
        <h2
          id="supplier-concentration-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          SUPPLIER CONCENTRATION
        </h2>
        <span className="font-mono text-[10px] text-orbit-ink-faint">
          {rows.length} Active Contracts
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[380px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              <th scope="col" className="pb-2 font-normal">Supplier</th>
              <th scope="col" className="pb-2 text-right font-normal">Volume</th>
              <th scope="col" className="pb-2 text-right font-normal">Share</th>
              <th scope="col" className="pb-2 text-right font-normal">Disrupted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border/60">
            {rows.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-orbit-panel-raised/50">
                <td className="py-2.5 pr-2">
                  <span className="text-orbit-ink font-medium block">{r.name}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-orbit-ink-faint">
                    {r.grade} · {r.contractType}
                  </span>
                </td>
                <td className="py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                  {r.volume.toLocaleString()} kbd
                </td>
                <td className="py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                  {r.share.toFixed(1)}%
                </td>
                <td className="py-2.5 text-right">
                  <span
                    className={
                      r.hormuz
                        ? 'inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-orbit-red font-semibold'
                        : 'inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-orbit-ink-faint'
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${r.hormuz ? 'bg-orbit-red' : 'bg-orbit-green'}`}
                    />
                    {r.hormuz ? 'Hormuz' : 'Open'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-orbit-border pt-3 font-mono text-[10px] text-orbit-ink-faint">
        <span>HERFINDAHL (HHI): <strong className="text-orbit-ink">{hhi.toFixed(3)}</strong></span>
        <span>SUPPLIER DIVERSITY: <strong className="text-orbit-amber">{solverDiversity.toFixed(1)} / 25</strong></span>
      </div>
    </section>
  );
}
