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
      title={hormuz ? 'Transits Hormuz — Disrupted' : 'Transits outside Hormuz'}
      className={`h-2 w-2 shrink-0 rounded-full ${hormuz ? 'bg-orbit-red ring-2 ring-orbit-red/30' : 'bg-orbit-green'}`}
    />
  );
}

function LayerHeader({ step, title, detail }: { step: string; title: string; detail: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border pb-2">
      <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-orbit-ink">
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
    <div className="flex items-center gap-3 py-2" aria-hidden="true">
      <span className="h-px w-8 shrink-0 bg-orbit-border-strong" />
      <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-orbit-ink-faint">
        ↓ {label}
      </span>
      <span className="h-px flex-1 bg-orbit-border-strong" />
    </div>
  );
}

function Node({
  corridor,
  title,
  meta,
  highlight,
}: {
  corridor?: Corridor;
  title: string;
  meta: string;
  highlight?: boolean;
}) {
  return (
    <li
      className={`border p-3.5 transition-colors ${
        highlight
          ? 'border-orbit-red/40 bg-orbit-panel-raised border-l-2 border-l-orbit-red'
          : 'border-orbit-border bg-orbit-panel hover:bg-orbit-panel-raised'
      }`}
    >
      <div className="flex items-center gap-2">
        {corridor && <LaneDot corridor={corridor} />}
        <span className="min-w-0 truncate text-xs sm:text-sm font-medium text-orbit-ink" title={title}>
          {title}
        </span>
      </div>
      <p className="mt-1 font-mono text-[10px] uppercase leading-relaxed tracking-[0.06em] text-orbit-ink-dim">
        {meta}
      </p>
    </li>
  );
}

/**
 * Systems topology diagram:
 * SUPPLIERS → ROUTES → PORTS / STORAGE → REFINERIES → DEMAND.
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
    <section aria-labelledby="network-overview-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="network-overview-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          PHYSICAL TOPOLOGY NETWORK
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          End-to-End Material Balance
        </span>
      </div>
      <p className="mt-1 max-w-2xl text-xs sm:text-sm text-orbit-ink-dim">
        Dependency flow from origin crude grades down to contracted refinery offtake.
        Red nodes indicate routes or suppliers that transit the closed Hormuz corridor.
      </p>

      <div className="mt-6 space-y-1">
        {/* 01 SUPPLIERS */}
        <LayerHeader
          step="01"
          title="Supply Origins"
          detail={`${network.suppliers.length} Grades · ${totalAllocated.toLocaleString()} kbd Total Contracted`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {network.suppliers.map((s) => (
            <Node
              key={s.id}
              corridor={s.corridor}
              highlight={s.corridor === 'hormuz'}
              title={s.name}
              meta={`${s.grade} · ${s.apiGravity}° API · ${s.sulphurPct}%S · ${(supplierVolumes.get(s.id) ?? 0).toLocaleString()} kbd`}
            />
          ))}
        </ul>

        <LayerLink label="LIFTED ONTO SHIPPING LANES" />

        {/* 02 ROUTES */}
        <LayerHeader
          step="02"
          title="Maritime Routes"
          detail={`${network.routes.length} Lanes · ${network.routes.filter((r) => r.corridor === 'hormuz').length} via Hormuz`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {network.routes.map((r) => (
            <Node
              key={r.id}
              corridor={r.corridor}
              highlight={r.corridor === 'hormuz'}
              title={`${portName(r.originPortId).split(' ')[0]} → ${portName(r.destPortId).split(' ')[0]}`}
              meta={`${CORRIDOR_LABEL[r.corridor]} · ${r.transitDays}d · ${(routeVolumes.get(r.id) ?? 0).toLocaleString()} / ${r.capacityKbd.toLocaleString()} kbd`}
            />
          ))}
        </ul>

        <LayerLink label="DISCHARGED INTO RECEIVING TERMINALS" />

        {/* 03 PORTS & STORAGE */}
        <LayerHeader
          step="03"
          title="Ports & Storage Caverns"
          detail={`${dischargePorts.length} Inbound Ports · ${network.storageHubs.length} Storage Hubs`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-3">
          {dischargePorts.map((p) => (
            <Node
              key={p.id}
              title={p.name}
              meta={`Discharge ${dischargeVolume(p.id).toLocaleString()} kbd${p.isSingleBerth ? ' · Single Berth' : ''}`}
            />
          ))}
          {network.storageHubs.map((h) => (
            <Node
              key={h.id}
              title={h.name}
              meta={`${h.currentKbbl.toLocaleString()} / ${h.capacityKbbl.toLocaleString()} kbbl · Reserve ${h.strategicReserveKbbl.toLocaleString()}`}
            />
          ))}
        </ul>

        <LayerLink label="FEEDS REFINERY PROCESSING UNITS" />

        {/* 04 REFINERIES */}
        <LayerHeader
          step="04"
          title="Refinery Complexes"
          detail={`${network.facilities.length} Plants Process Feedstock`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {network.facilities.map((f) => {
            const st = stateByName.get(f.id);
            const atRisk = st?.atRisk;
            return (
              <Node
                key={f.id}
                highlight={atRisk}
                title={f.name}
                meta={`Run ${(st?.requiredRunKbd ?? 0).toLocaleString()} kbd · Min ${f.minimumRunKbd.toLocaleString()} kbd · ${st?.daysOfCover.toFixed(1) ?? '—'}d Cover`}
              />
            );
          })}
        </ul>

        <LayerLink label="DELIVERS TO CONSUMPTION CENTERS" />

        {/* 05 DEMAND */}
        <LayerHeader
          step="05"
          title="Contracted Demand Offtake"
          detail={`${network.demandContracts.length} Priority Offtake Commitments`}
        />
        <ul className="mt-2 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
          {demandByFacility.flatMap(({ facility, contracts }) =>
            contracts.map((c) => (
              <Node
                key={c.id}
                title={`${facility.name.split(' ')[0]} · ${c.customerSegment}`}
                meta={`${c.volumeKbd} kbd · Priority Tier ${c.priority}`}
              />
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
