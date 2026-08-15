import type { Network, SlateCheck } from '@/types/orbit';

type Cell = 'exposed' | 'covered' | 'incompatible' | 'none';

/**
 * Exposure matrix — one glance at where every plant stands against every
 * grade. No scoring: ● exposed = the lane carrying this grade transits the
 * closed corridor, ○ covered = the lane routes outside it, × incompatible =
 * the solver's slate check refuses the grade, — = no allocation.
 */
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
    exposed: 'text-orbit-red',
    covered: 'text-orbit-green',
    incompatible: 'text-orbit-amber',
    none: 'text-orbit-ink-faint',
  };

  const hormuzIndex = suppliers.findIndex((s) => s.corridor === 'hormuz');
  const hormuzCount = suppliers.filter((s) => s.corridor === 'hormuz').length;

  return (
    <section aria-labelledby="exposure-matrix-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="exposure-matrix-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Exposure matrix
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        <span className="text-orbit-red">● exposed</span> ·{' '}
        <span className="text-orbit-green">○ covered</span> ·{' '}
        <span className="text-orbit-amber">× incompatible</span> ·{' '}
        <span className="text-orbit-ink-faint">— no allocation</span>
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="sticky left-0 bg-orbit-bg px-3 py-2 text-left font-normal">
                Facility
              </th>
              {suppliers.map((s) => (
                <th key={s.id} scope="col" className="px-2 py-2 text-center font-normal">
                  <span className={s.corridor === 'hormuz' ? 'text-orbit-red' : 'text-orbit-ink-dim'}>
                    {s.grade.split(' ').pop()}
                  </span>
                </th>
              ))}
            </tr>
            <tr className="border-b border-orbit-border font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="sticky left-0 bg-orbit-bg px-3 py-1 text-left font-normal" />
              {suppliers.map((s, i) => (
                <th key={s.id} scope="col" className="px-2 py-1 text-center font-normal">
                  {i < hormuzIndex + hormuzCount && i >= hormuzIndex ? 'Hormuz' : 'Outside'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {facilities.map((f) => (
              <tr key={f.id} className="border-b border-orbit-border last:border-b-0">
                <th
                  scope="row"
                  className="sticky left-0 bg-orbit-bg px-3 py-2.5 text-left font-normal text-orbit-ink"
                >
                  {f.name}
                </th>
                {suppliers.map((s) => {
                  const c = cell(f.id, s.id);
                  return (
                    <td
                      key={s.id}
                      className={`px-2 py-2.5 text-center font-mono text-base ${CELL_CLASS[c]}`}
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
