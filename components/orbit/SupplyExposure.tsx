import Link from 'next/link';
import type { Network, SolvedState } from '@/types/orbit';

const labelClass = 'font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint';

/**
 * Concise supply exposure for the executive view.
 */
export default function SupplyExposure({ network, solved }: { network: Network; solved: SolvedState }) {
  const supplierVolumes = new Map<string, number>();
  const routeVolumes = new Map<string, number>();
  let total = 0;
  for (const a of network.allocations) {
    supplierVolumes.set(a.supplierId, (supplierVolumes.get(a.supplierId) ?? 0) + a.volumeKbd);
    routeVolumes.set(a.routeId, (routeVolumes.get(a.routeId) ?? 0) + a.volumeKbd);
    total += a.volumeKbd;
  }

  let hormuzVolume = 0;
  for (const a of network.allocations) {
    if (network.routes.find((r) => r.id === a.routeId)?.corridor === 'hormuz') hormuzVolume += a.volumeKbd;
  }

  const share = (v: number): string => (total > 0 ? ((v / total) * 100).toFixed(0) : '0');

  const topSupplier = [...supplierVolumes.entries()].sort((a, b) => b[1] - a[1])[0];
  const topSupplierName = topSupplier
    ? network.suppliers.find((s) => s.id === topSupplier[0])?.name ?? topSupplier[0]
    : null;

  const topTwoSuppliers = [...supplierVolumes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2);
  const topRoutes = [...routeVolumes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2);
  const portShort = (id: string): string =>
    network.ports.find((p) => p.id === id)?.name.split(' ')[0] ?? id;
  const routeLabel = (id: string): string => {
    const r = network.routes.find((x) => x.id === id);
    return r ? `${portShort(r.originPortId)} → ${portShort(r.destPortId)}` : id;
  };
  const supplierName = (id: string): string => network.suppliers.find((s) => s.id === id)?.name ?? id;

  return (
    <section
      aria-labelledby="supply-exposure-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-orbit-border pb-3">
        <h2
          id="supply-exposure-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          SUPPLY & CORRIDOR CONCENTRATION
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Network Vulnerability
        </span>
      </div>

      <dl className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between gap-4 border border-orbit-border/60 bg-orbit-bg/50 px-3.5 py-2.5 rounded-xs">
          <div>
            <dt className={labelClass}>Single Corridor (Hormuz)</dt>
            <dd className="text-xs text-orbit-ink-dim">Share of total delivered network crude</dd>
          </div>
          <dd className="font-mono text-xl font-medium tabular-nums text-orbit-red">
            {share(hormuzVolume)}%
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 border border-orbit-border/60 bg-orbit-bg/50 px-3.5 py-2.5 rounded-xs">
          <div>
            <dt className={labelClass}>Dominant Supplier</dt>
            <dd className="text-xs text-orbit-ink">{topSupplierName ?? '—'}</dd>
          </div>
          <dd className="font-mono text-xl font-medium tabular-nums text-orbit-ink">
            {topSupplier ? `${share(topSupplier[1])}%` : '—'}
          </dd>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
            <dt className={labelClass}>Supplier Diversity</dt>
            <dd className="mt-0.5 font-mono text-sm tabular-nums text-orbit-ink">
              {solved.ociBreakdown.supplierDiversity.toFixed(1)} <span className="text-[10px] text-orbit-ink-faint">/ 25</span>
            </dd>
          </div>
          <div className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
            <dt className={labelClass}>Route Diversity</dt>
            <dd className="mt-0.5 font-mono text-sm tabular-nums text-orbit-ink">
              {solved.ociBreakdown.routeDiversity.toFixed(1)} <span className="text-[10px] text-orbit-ink-faint">/ 25</span>
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 border-t border-orbit-border pt-4">
        <div>
          <h3 className={labelClass}>Top Lifted Suppliers</h3>
          <ul className="mt-1.5 space-y-1 font-mono text-xs text-orbit-ink-dim">
            {topTwoSuppliers.map(([id, v]) => (
              <li key={id} className="flex items-center justify-between">
                <span className="truncate pr-2">{supplierName(id)}</span>
                <span className="tabular-nums font-medium text-orbit-ink">{share(v)}%</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={labelClass}>Top Transited Routes</h3>
          <ul className="mt-1.5 space-y-1 font-mono text-xs text-orbit-ink-dim">
            {topRoutes.map(([id, v]) => (
              <li key={id} className="flex items-center justify-between">
                <span className="truncate pr-2">{routeLabel(id)}</span>
                <span className="tabular-nums font-medium text-orbit-ink">{share(v)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex justify-end border-t border-orbit-border pt-3">
        <Link
          href="/network"
          className="inline-flex items-center border border-orbit-border-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors"
        >
          View Full Network Map →
        </Link>
      </div>
    </section>
  );
}
