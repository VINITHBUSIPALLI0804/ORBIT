import Link from 'next/link';
import type { Network, SolvedState } from '@/types/orbit';

const labelClass = 'font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const linkClass =
  'inline-block self-start border border-orbit-amber px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-amber hover:bg-orbit-amber/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

/**
 * Concise supply exposure for the executive view. Concentration shares are the
 * existing allocations regrouped (the same regrouping the Network & Exposure
 * screen performs) and the diversity numbers are solve()'s own OCI dimensions
 * — nothing here is a new exposure index or a new score.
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
      <h2
        id="supply-exposure-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Supply exposure
      </h2>

      <dl className="mt-4 space-y-0">
        <div className="flex items-baseline justify-between gap-4 border-b border-orbit-border py-3">
          <div>
            <dt className={labelClass}>Largest supplier</dt>
            <dd className="mt-0.5 text-sm text-orbit-ink">{topSupplierName ?? '—'}</dd>
          </div>
          <dd className="font-mono text-xl tabular-nums text-orbit-ink">
            {topSupplier ? `${share(topSupplier[1])}%` : '—'}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-b border-orbit-border py-3">
          <div>
            <dt className={labelClass}>Single corridor (Hormuz)</dt>
            <dd className="mt-0.5 text-sm text-orbit-ink">Share of delivered volume</dd>
          </div>
          <dd className="font-mono text-xl tabular-nums text-orbit-amber">{share(hormuzVolume)}%</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className={labelClass}>Supplier diversity</dt>
          <dd className="font-mono text-sm tabular-nums text-orbit-ink">
            {solved.ociBreakdown.supplierDiversity.toFixed(1)} / 25
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className={labelClass}>Route diversity</dt>
          <dd className="font-mono text-sm tabular-nums text-orbit-ink">
            {solved.ociBreakdown.routeDiversity.toFixed(1)} / 25
          </dd>
        </div>
      </dl>

      <div className="mt-2 grid gap-4 border-t border-orbit-border pt-4 sm:grid-cols-2">
        <div>
          <h3 className={labelClass}>Critical suppliers</h3>
          <ul className="mt-2 space-y-1 text-xs text-orbit-ink-dim">
            {topTwoSuppliers.map(([id, v]) => (
              <li key={id} className="flex items-baseline justify-between gap-2">
                <span>{supplierName(id)}</span>
                <span className="font-mono tabular-nums">{share(v)}%</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={labelClass}>Critical routes</h3>
          <ul className="mt-2 space-y-1 text-xs text-orbit-ink-dim">
            {topRoutes.map(([id, v]) => (
              <li key={id} className="flex items-baseline justify-between gap-2">
                <span>{routeLabel(id)}</span>
                <span className="font-mono tabular-nums">{share(v)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex justify-end border-t border-orbit-border pt-4">
        <Link href="/network" className={linkClass}>
          View network →
        </Link>
      </div>
    </section>
  );
}
