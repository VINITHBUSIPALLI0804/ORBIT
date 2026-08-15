import type { Corridor, FacilityState, Network } from '@/types/orbit';
import { sum } from '@/lib/calculations';

const CORRIDOR_LABEL: Record<Corridor, string> = {
  hormuz: 'Hormuz',
  redSea: 'Red Sea',
  capeOfGoodHope: 'Cape',
  suez: 'Suez',
  pipeline: 'Pipeline',
};

function LaneDot({ corridor }: { corridor: Corridor }) {
  const hormuz = corridor === 'hormuz';
  return (
    <span
      aria-hidden="true"
      title={hormuz ? 'Transits Hormuz — disrupted' : 'Routes outside Hormuz'}
      className={`h-1.5 w-1.5 shrink-0 rounded-full ${hormuz ? 'bg-orbit-red' : 'bg-orbit-green'}`}
    />
  );
}

function LayerHeader({ step, title, detail }: { step: string; title: string; detail: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
        <span className="text-orbit-amber">{step}</span> {title}
      </h3>
      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
        {detail}
      </span>
    </div>
  );
}

function LayerLink({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 py-1" aria-hidden="true">
      <span className="h-px w-10 shrink-0 bg-orbit-border-strong" />
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
        {label}
      </span>
      <span className="h-px flex-1 bg-orbit-border-strong" />
    </div>
  );
}

function Node({ corridor, title, meta }: { corridor?: Corridor; title: string; meta: string }) {
  return (
    <li className="border border-orbit-border bg-orbit-panel px-3 py-2.5">
      <div className="flex items-center gap-2">
        {corridor && <LaneDot corridor={corridor} />}
        <span className="min-w-0 truncate text-sm text-orbit-ink" title={title}>
          {title}
        </span>
      </div>
      <p className="mt-1 font-mono text-[10px] uppercase leading-relaxed tracking-[0.06em] text-orbit-ink-faint">
        {meta}
      </p>
    </li>
  );
}

/**
 * The network as a systems diagram, not a map: SUPPLIERS → ROUTES →
 * PORTS / STORAGE → REFINERIES → DEMAND. Every label is an existing entity;
 * every volume is an existing allocation regrouped. Hormuz lanes carry the
 * red lane-dot; everything else routes outside the corridor.
 */
export default function NetworkOverview({
  network,
  supplierVolumes,
  routeVolumes,
  totalAllocated,
  stateByName,
}: {
  network: Network;
  supplierVolumes: Map<string, number>;
  routeVolumes: Map<string, number>;
  totalAllocated: number;
  stateByName: Map<string, FacilityState>;
}) {
  const portName = (id: string) => network.ports.find((p) => p.id === id)?.name ?? id;

  const dischargePorts = network.ports.filter((p) =>
    network.facilities.some((f) => f.inboundPortId === p.id),
  );

  const dischargeVolume = (portId: string) =>
    sum(
      network.allocations
        .filter(
          (a) =>
            network.facilities.find((f) => f.id === a.facilityId)?.inboundPortId === portId,
        )
        .map((a) => a.volumeKbd),
    );

  const demandByFacility = network.facilities.map((f) => ({
    facility: f,
    contracts: network.demandContracts.filter((c) => c.facilityId === f.id),
  }));

  return (
    <section aria-labelledby="network-overview-heading">
      <h2
        id="network-overview-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Network overview
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        How barrels reach the demand base — supplier → route → port · storage →
        refinery → demand. Red lanes transit the corridor the disruption closes.
      </p>

      <div className="mt-6 space-y-0.5">
        {/* SUPPLIERS */}
        <LayerHeader
          step="01"
          title="Suppliers"
          detail={`${network.suppliers.length} grades · ${totalAllocated.toLocaleString()} kbd contracted`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {network.suppliers.map((s) => (
            <Node
              key={s.id}
              corridor={s.corridor}
              title={s.name}
              meta={`${s.grade} · ${s.apiGravity}° · ${s.sulphurPct}%S · ${(supplierVolumes.get(s.id) ?? 0).toLocaleString()} kbd · ${CORRIDOR_LABEL[s.corridor]}`}
            />
          ))}
        </ul>

        <LayerLink label="allocated to" />

        {/* ROUTES */}
        <LayerHeader
          step="02"
          title="Routes"
          detail={`${network.routes.length} lanes · ${network.routes.filter((r) => r.corridor === 'hormuz').length} through Hormuz`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {network.routes.map((r) => (
            <Node
              key={r.id}
              corridor={r.corridor}
              title={`${portName(r.originPortId).split(' ')[0]} → ${portName(r.destPortId).split(' ')[0]}`}
              meta={`${CORRIDOR_LABEL[r.corridor]} · ${r.transitDays}d · ${(routeVolumes.get(r.id) ?? 0).toLocaleString()} / ${r.capacityKbd.toLocaleString()} kbd`}
            />
          ))}
        </ul>

        <LayerLink label="discharged into" />

        {/* PORTS / STORAGE */}
        <LayerHeader
          step="03"
          title="Ports · Storage"
          detail={`${dischargePorts.length} discharge points · ${network.storageHubs.length} storage hubs`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-3">
          {dischargePorts.map((p) => (
            <Node
              key={p.id}
              title={p.name}
              meta={`discharge ${dischargeVolume(p.id).toLocaleString()} kbd${p.isSingleBerth ? ' · single berth' : ''}`}
            />
          ))}
          {network.storageHubs.map((h) => (
            <Node
              key={h.id}
              title={h.name}
              meta={`${h.currentKbbl.toLocaleString()} / ${h.capacityKbbl.toLocaleString()} kbbl · reserve ${h.strategicReserveKbbl.toLocaleString()}`}
            />
          ))}
        </ul>

        <LayerLink label="feeds" />

        {/* REFINERIES */}
        <LayerHeader
          step="04"
          title="Refineries"
          detail={`${network.facilities.length} plants · ${network.facilities.length} feedstocks scheduled`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {network.facilities.map((f) => {
            const st = stateByName.get(f.id);
            return (
              <Node
                key={f.id}
                title={f.name}
                meta={`run ${(st?.requiredRunKbd ?? 0).toLocaleString()} kbd · min ${f.minimumRunKbd.toLocaleString()} kbd · ${st?.daysOfCover.toFixed(1) ?? '—'}d cover`}
              />
            );
          })}
        </ul>

        <LayerLink label="serves" />

        {/* DEMAND */}
        <LayerHeader
          step="05"
          title="Demand"
          detail={`${network.demandContracts.length} contracts · ${sum(network.demandContracts.map((c) => c.volumeKbd)).toLocaleString()} kbd offtake`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {demandByFacility.flatMap(({ facility, contracts }) =>
            contracts.map((c) => (
              <Node
                key={c.id}
                title={`${facility.name.split(' ')[0]} · ${c.customerSegment}`}
                meta={`${c.volumeKbd} kbd · priority ${c.priority}`}
              />
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
