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
      <header className="flex items-center justify-between border-b border-orbit-border px-4 py-2.5">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-red">
          {title}
        </h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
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
  accent,
}: {
  title: string;
  meta: string;
  accent?: boolean;
}) {
  return (
    <li className="px-4 py-2.5">
      <p className={`text-sm ${accent ? 'text-orbit-red' : 'text-orbit-ink'}`}>{title}</p>
      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
        {meta}
      </p>
    </li>
  );
}

/**
 * Hormuz dependency — how the disruption propagates: the corridor, the lanes
 * that ride it, the suppliers whose grades ride those lanes, and the plants
 * that depend on them. All derived from existing routes/suppliers/allocations.
 */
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
    <section aria-labelledby="hormuz-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="hormuz-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Hormuz dependency
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        One corridor, three degrees of separation: closing Hormuz dries the
        lanes, strands the suppliers that lift there, and starves the plants
        that depend on them.
      </p>

      <div className="mt-5 flex flex-col gap-2 lg:flex-row lg:items-stretch lg:gap-0">
        <div className="flex-1 border border-orbit-red/50 bg-orbit-red/10 px-4 py-3 lg:mr-2">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-red" aria-hidden="true" />
            <h3 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-red">
              Hormuz
            </h3>
          </div>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            Corridor closure · day 0
          </p>
        </div>

        <div className="hidden items-center px-1 font-mono text-orbit-red lg:flex" aria-hidden="true">
          →
        </div>
        <div className="py-1 text-center font-mono text-orbit-red lg:hidden" aria-hidden="true">
          ↓
        </div>

        <Band title="Affected routes" count={hormuzRoutes.length}>
          {hormuzRoutes.map((r) => (
            <Row
              key={r.id}
              title={`${portShort(r.originPortId)} → ${portShort(r.destPortId)}`}
              meta={`${r.transitDays}d transit · ${(routeVolumes.get(r.id) ?? 0).toLocaleString()} kbd`}
              accent
            />
          ))}
        </Band>

        <div className="hidden items-center px-1 font-mono text-orbit-red lg:flex" aria-hidden="true">
          →
        </div>
        <div className="py-1 text-center font-mono text-orbit-red lg:hidden" aria-hidden="true">
          ↓
        </div>

        <Band title="Affected suppliers" count={hormuzSuppliers.length}>
          {hormuzSuppliers.map((s) => (
            <Row
              key={s.id}
              title={s.name}
              meta={`${s.grade} · ${(supplierVolumes.get(s.id) ?? 0).toLocaleString()} kbd lifted`}
              accent
            />
          ))}
        </Band>

        <div className="hidden items-center px-1 font-mono text-orbit-red lg:flex" aria-hidden="true">
          →
        </div>
        <div className="py-1 text-center font-mono text-orbit-red lg:hidden" aria-hidden="true">
          ↓
        </div>

        <Band title="Affected facilities" count={hormuzFacilities.length}>
          {hormuzFacilities.map((f) => (
            <Row
              key={f.id}
              title={f.name}
              meta={`${volumeOf(f.id, true).toLocaleString()} of ${volumeOf(f.id, false).toLocaleString()} kbd via Hormuz`}
              accent
            />
          ))}
        </Band>
      </div>
    </section>
  );
}
