import type { Network, SlateCheck } from '@/types/orbit';

type Cell = 'exposed' | 'covered' | 'incompatible' | 'none';

export default function ExposureMatrix({
  network,
  slateChecks,
}: {
  network: Network;
  slateChecks: SlateCheck[];
}) {
  const suppliers = network.suppliers;
  const facilities = network.facilities;

  const cell = (facilityId: string, supplierId: string): Cell => {
    const check = slateChecks.find(
      (c) => c.supplierId === supplierId && c.facilityId === facilityId,
    );
    if (check && !check.compatible) return 'incompatible';

    const allocs = network.allocations.filter(
      (a) => a.facilityId === facilityId && a.supplierId === supplierId,
    );
    if (allocs.length === 0) return 'none';

    const hormuz = allocs.some(
      (a) => network.routes.find((r) => r.id === a.routeId)?.corridor === 'hormuz',
    );
    return hormuz ? 'exposed' : 'covered';
  };

  const CELL_MARK: Record<Cell, string> = {
    exposed: '●',
    covered: '○',
    incompatible: '×',
    none: '—',
  };

  const CELL_CLASS: Record<Cell, string> = {
    exposed: 'text-orbit-red font-bold',
    covered: 'text-orbit-green font-bold',
    incompatible: 'text-orbit-amber font-bold',
    none: 'text-orbit-ink-faint/40',
  };

  const hormuzIndex = suppliers.findIndex((s) => s.corridor === 'hormuz');
  const hormuzCount = suppliers.filter((s) => s.corridor === 'hormuz').length;

  return (
    <section aria-labelledby="exposure-matrix-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="exposure-matrix-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          COMPREHENSIVE EXPOSURE MATRIX
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Refineries × Feedstock Grades
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-dim">
        <span className="flex items-center gap-1.5">
          <span className="text-orbit-red font-bold">●</span> Disrupted (Hormuz route)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-orbit-green font-bold">○</span> Active (Outside corridor)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-orbit-amber font-bold">×</span> Incompatible (Slate blocked)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-orbit-ink-faint">—</span> No allocation
        </span>
      </div>

      <div className="mt-4 overflow-x-auto border border-orbit-border bg-orbit-panel">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-orbit-border bg-orbit-panel-raised font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="sticky left-0 bg-orbit-panel-raised px-4 py-2.5 text-left font-semibold">
                Facility
              </th>
              {suppliers.map((s) => (
                <th key={s.id} scope="col" className="px-3 py-2.5 text-center font-normal">
                  <span className={s.corridor === 'hormuz' ? 'text-orbit-red font-semibold' : 'text-orbit-ink-dim'}>
                    {s.grade.split(' ').slice(0, 2).join(' ')}
                  </span>
                </th>
              ))}
            </tr>
            <tr className="border-b border-orbit-border bg-orbit-bg/50 font-mono text-[8px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="sticky left-0 bg-orbit-bg/50 px-4 py-1 text-left font-normal" />
              {suppliers.map((s, i) => (
                <th key={s.id} scope="col" className="px-3 py-1 text-center font-normal">
                  {i < hormuzIndex + hormuzCount && i >= hormuzIndex ? (
                    <span className="text-orbit-red">Hormuz</span>
                  ) : (
                    <span>Outside</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border/60">
            {facilities.map((f) => (
              <tr key={f.id} className="transition-colors hover:bg-orbit-panel-raised/50">
                <th
                  scope="row"
                  className="sticky left-0 bg-orbit-panel px-4 py-3 text-left font-medium text-orbit-ink"
                >
                  {f.name}
                </th>
                {suppliers.map((s) => {
                  const c = cell(f.id, s.id);
                  return (
                    <td
                      key={s.id}
                      className={`px-3 py-3 text-center font-mono text-base ${CELL_CLASS[c]}`}
                      aria-label={`${f.name} / ${s.grade}: ${c}`}
                    >
                      {CELL_MARK[c]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
