import type { Network } from '@/types/orbit';
import { herfindahl } from '@/lib/calculations';

/**
 * Supplier concentration — where contracted volume sits, and which of it the
 * closure touches. Volumes are existing allocations regrouped; the HHI reuses
 * the same primitive the OCI supplier-diversity score is built from.
 */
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
    <section aria-labelledby="supplier-concentration-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="supplier-concentration-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Supplier concentration
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        Contracted volume by supplier. Affected rows lift through Hormuz.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="px-3 py-2 text-left font-normal">Supplier</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Volume</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Share</th>
              <th scope="col" className="px-3 py-2 text-right font-normal">Affected</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-orbit-border last:border-b-0">
                <td className="px-3 py-2.5">
                  <span className="text-orbit-ink">{r.name}</span>
                  <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
                    {r.grade} · {r.contractType}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                  {r.volume.toLocaleString()} kbd
                </td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-orbit-ink-dim">
                  {r.share.toFixed(1)}%
                </td>
                <td className="px-3 py-2.5 text-right">
                  <span
                    className={
                      r.hormuz
                        ? 'inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-red'
                        : 'inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint'
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${r.hormuz ? 'bg-orbit-red' : 'bg-orbit-green'}`}
                    />
                    {r.hormuz ? 'Yes' : 'No'}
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
          OCI supplier diversity {solverDiversity.toFixed(1)} / 25
        </p>
      </div>
    </section>
  );
}
