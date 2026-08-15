import type { Network } from '@/types/orbit';
import { sum } from '@/lib/calculations';

function Band({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="flex-1 border border-orbit-border bg-orbit-panel">
      <header className="flex items-center justify-between border-b border-orbit-border px-4 py-2.5 bg-orbit-panel-raised">
        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-red">
          {title}
        </h3>
        <span className="font-mono text-[10px] font-semibold text-orbit-red px-1.5 py-0.2 rounded-xs border border-orbit-red/40 bg-orbit-red/10">
          {count}
        </span>
      </header>
      <ul className="divide-y divide-orbit-border">{children}</ul>
    </section>
  );
}

function Row({
  title,
  meta,
}: {
  title: string;
  meta: string;
}) {
  return (
    <li className="px-4 py-3 transition-colors hover:bg-orbit-panel-raised/50">
      <p className="text-xs sm:text-sm font-medium text-orbit-ink">{title}</p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-orbit-ink-dim">
        {meta}
      </p>
    </li>
  );
}

export default function HormuzDependency({
  network,
  supplierVolumes,
  routeVolumes,
  hormuzFacilityIds,
}: {
  network: Network;
  supplierVolumes: Map<string, number>;
  routeVolumes: Map<string, number>;
  hormuzFacilityIds: Set<string>;
}) {
  const hormuzRoutes = network.routes.filter((r) => r.corridor === 'hormuz');
  const hormuzSuppliers = network.suppliers.filter((s) => s.corridor === 'hormuz');
  const hormuzFacilities = network.facilities.filter((f) => hormuzFacilityIds.has(f.id));

  const portShort = (id: string) =>
    network.ports.find((p) => p.id === id)?.name.split(' ')[0] ?? id;

  const volumeOf = (facilityId: string, hormuzOnly: boolean) =>
    sum(
      network.allocations
        .filter((a) => {
          const route = network.routes.find((r) => r.id === a.routeId);
          if (!route) return false;
          return a.facilityId === facilityId && (!hormuzOnly || route.corridor === 'hormuz');
        })
        .map((a) => a.volumeKbd),
    );

  return (
    <section aria-labelledby="hormuz-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="hormuz-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          HORMUZ DISRUPTION CASCADE
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          3 Degrees of Separation
        </span>
      </div>
      <p className="mt-1 max-w-2xl text-xs sm:text-sm text-orbit-ink-dim">
        Closing the Strait of Hormuz immediately closes transiting sea lanes, isolates suppliers
        that load in the Persian Gulf, and deprives dependent downstream refineries.
      </p>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-2">
        {/* Origin Choke Point */}
        <div className="flex-none lg:w-48 border border-orbit-red/50 bg-orbit-red/10 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-orbit-red animate-pulse" aria-hidden="true" />
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-orbit-red">
                HORMUZ CHOKE
              </h3>
            </div>
            <p className="mt-2 text-xs font-medium text-orbit-ink">
              Corridor Closure
            </p>
            <p className="mt-1 font-mono text-[10px] text-orbit-ink-dim uppercase">
              Day 0 Shock
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-orbit-red/30">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-red">
              100% Lane Stoppage
            </span>
          </div>
        </div>

        <div className="hidden items-center justify-center font-mono text-orbit-red text-xs lg:flex" aria-hidden="true">
          →
        </div>

        {/* Affected Routes */}
        <Band title="Blocked Sea Lanes" count={hormuzRoutes.length}>
          {hormuzRoutes.map((r) => (
            <Row
              key={r.id}
              title={`${portShort(r.originPortId)} → ${portShort(r.destPortId)}`}
              meta={`${r.transitDays}d Transit · ${(routeVolumes.get(r.id) ?? 0).toLocaleString()} kbd`}
            />
          ))}
        </Band>

        <div className="hidden items-center justify-center font-mono text-orbit-red text-xs lg:flex" aria-hidden="true">
          →
        </div>

        {/* Affected Suppliers */}
        <Band title="Stranded Crude Grades" count={hormuzSuppliers.length}>
          {hormuzSuppliers.map((s) => (
            <Row
              key={s.id}
              title={s.name}
              meta={`${s.grade} · ${(supplierVolumes.get(s.id) ?? 0).toLocaleString()} kbd Lifted`}
            />
          ))}
        </Band>

        <div className="hidden items-center justify-center font-mono text-orbit-red text-xs lg:flex" aria-hidden="true">
          →
        </div>

        {/* Affected Facilities */}
        <Band title="Exposed Refineries" count={hormuzFacilities.length}>
          {hormuzFacilities.map((f) => (
            <Row
              key={f.id}
              title={f.name}
              meta={`${volumeOf(f.id, true).toLocaleString()} of ${volumeOf(f.id, false).toLocaleString()} kbd from Hormuz`}
            />
          ))}
        </Band>
      </div>
    </section>
  );
}
