'use client';

import { useMemo, useState, useRef } from 'react';
import Link from 'next/link';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { sum } from '@/lib/calculations';
import { PRESENTATION_ROUTES, CHOKEPOINTS, getNetworkSummary } from '@/data/presentationRoutes';

import OrbitShell from '@/components/orbit/OrbitShell';
import LazyOrbitMap, { type MapSelection, type OrbitMapRef } from '@/components/map/OrbitMap';
import MapControls from '@/components/map/MapControls';
import MapInfoPanel from '@/components/map/MapInfoPanel';
import MapLegend, { MapLegendBadge } from '@/components/map/MapLegend';
import MapExplanation from '@/components/map/MapExplanation';
import HormuzDependency from '@/components/orbit/HormuzDependency';
import SlateConstraint from '@/components/orbit/SlateConstraint';
import InventoryExposure from '@/components/orbit/InventoryExposure';
import FacilityExposure from '@/components/orbit/FacilityExposure';
import ExposureMatrix from '@/components/orbit/ExposureMatrix';
import KeyInsight from '@/components/orbit/KeyInsight';
import {
  ConcentrationEChart,
  BindingFacilityChart,
} from '@/components/charts/LazyCharts';
import DecisionClarity from '@/components/explain/DecisionClarity';
import ExplainTip from '@/components/explain/ExplainTip';
import { formatDaysWhole } from '@/components/orbit/format';

type FilterMode = 'all' | 'disrupted' | 'replacement' | 'blocked';
type EntityFilter = 'all' | 'suppliers' | 'routes' | 'ports' | 'storage' | 'facilities' | 'demand' | 'chokepoints';

/**
 * Network & Exposure — real geographic intelligence centerpiece.
 */
export default function NetworkExposure() {
  const scenario = baselineScenario;
  const solved = useMemo(() => solve(network, scenario), [scenario]);
  const [selection, setSelection] = useState<MapSelection>(null);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [entityFilter, setEntityFilter] = useState<EntityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [panelOpen, setPanelOpen] = useState(true);
  const [infoBarVisible, setInfoBarVisible] = useState(true);
  const [searchResult, setSearchResult] = useState<MapSelection | null>(null);
  const mapRef = useRef<OrbitMapRef>(null);
  const [mapBusy, setMapBusy] = useState(false);

  const supplierVolumes = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of network.allocations) {
      m.set(a.supplierId, (m.get(a.supplierId) ?? 0) + a.volumeKbd);
    }
    return m;
  }, []);

  const routeVolumes = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of network.allocations) {
      m.set(a.routeId, (m.get(a.routeId) ?? 0) + a.volumeKbd);
    }
    return m;
  }, []);

  const totalAllocated = useMemo(
    () => sum(network.allocations.map((a) => a.volumeKbd)),
    [],
  );

  const hormuzLaneVolume = useMemo(
    () =>
      sum(
        network.allocations
          .filter(
            (a) => network.routes.find((r) => r.id === a.routeId)?.corridor === 'hormuz',
          )
          .map((a) => a.volumeKbd),
      ),
    [],
  );

  const hormuzFacilityIds = useMemo(() => {
    const ids = new Set<string>();
    for (const a of network.allocations) {
      if (network.routes.find((r) => r.id === a.routeId)?.corridor === 'hormuz') {
        ids.add(a.facilityId);
      }
    }
    return ids;
  }, []);

  const hormuzSharePct = totalAllocated > 0 ? (hormuzLaneVolume / totalAllocated) * 100 : 0;

  const blockedPairs = useMemo(
    () => solved.slateChecks.filter((c) => !c.compatible),
    [solved.slateChecks],
  );

  const highlightRouteIds = useMemo(() => {
    if (!selection) return undefined;
    if (selection.kind === 'route') return [selection.id];
    if (selection.kind === 'facility') {
      return network.allocations
        .filter((a) => a.facilityId === selection.id)
        .map((a) => a.routeId);
    }
    if (selection.kind === 'supplier') {
      return network.allocations
        .filter((a) => a.supplierId === selection.id)
        .map((a) => a.routeId);
    }
    if (selection.kind === 'port') {
      return network.routes
        .filter((r) => r.originPortId === selection.id || r.destPortId === selection.id)
        .map((r) => r.id);
    }
    if (selection.kind === 'chokepoint') {
      return undefined;
    }
    return undefined;
  }, [selection]);

  const filterStates =
    filter === 'all'
      ? undefined
      : ([filter] as Array<'disrupted' | 'replacement' | 'blocked'>);

  // Entity type filtering for map display
  const entityFilterStates = entityFilter === 'all' ? undefined : [entityFilter];

  // Search handling
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResult(null);
      return;
    }
    const q = query.toLowerCase().trim();
    
    // Search suppliers
    const supplier = network.suppliers.find(
      (s) => s.name.toLowerCase().includes(q) || s.grade.toLowerCase().includes(q) || s.country.toLowerCase().includes(q)
    );
    if (supplier) {
      setSearchResult({ kind: 'supplier', id: supplier.id, props: {} });
      return;
    }

    // Search routes (by ID or corridor)
    const route = network.routes.find(
      (r) => r.id.toLowerCase().includes(q) || r.corridor.toLowerCase().includes(q)
    );
    if (route) {
      setSearchResult({ kind: 'route', id: route.id, props: {} });
      return;
    }

    // Search ports
    const port = network.ports.find(
      (p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)
    );
    if (port) {
      setSearchResult({ kind: 'port', id: port.id, props: {} });
      return;
    }

    // Search facilities
    const facility = network.facilities.find(
      (f) => f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q) || f.location.toLowerCase().includes(q)
    );
    if (facility) {
      setSearchResult({ kind: 'facility', id: facility.id, props: {} });
      return;
    }

    // Search chokepoints
    const chokepoint = CHOKEPOINTS.find(
      (c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
    if (chokepoint) {
      setSearchResult({ kind: 'chokepoint', id: chokepoint.id, props: {} });
      return;
    }

    setSearchResult(null);
  };

  const supplierPie = network.suppliers.map((s) => ({
    name: s.grade,
    value: supplierVolumes.get(s.id) ?? 0,
  }));

  const routePie = network.routes.map((r) => ({
    name: r.id,
    value: routeVolumes.get(r.id) ?? 0,
  }));

  const presentationSummary = getNetworkSummary();

  return (
    <OrbitShell
      title="Network & Exposure"
      scenarioContext="Baseline · 90-Day Closure"
      atmosphere={false}
    >
      <div className="-mx-4 -mt-8 space-y-8 sm:-mx-6 sm:-mt-10 lg:-mx-8">
        {/* Network Summary Panel */}
        <section className="border border-orbit-border bg-orbit-panel px-4 py-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Corridors</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-ink">{presentationSummary.totalRoutes}</p>
              <p className="text-[10px] text-orbit-ink-faint">presentation corridors</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Primary</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-ink">{presentationSummary.primaryCorridors}</p>
              <p className="text-[10px] text-orbit-ink-faint">major corridors</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Alternative</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-ink">{presentationSummary.alternativeCorridors}</p>
              <p className="text-[10px] text-orbit-ink-faint">replacement corridors</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Disrupted</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-red">{presentationSummary.disruptedCorridors}</p>
              <p className="text-[10px] text-orbit-ink-faint">currently unavailable</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Chokepoints</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-ink">{presentationSummary.chokepoints}</p>
              <p className="text-[10px] text-orbit-ink-faint">maritime chokepoints</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Ports</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-ink">{presentationSummary.uniquePorts}</p>
              <p className="text-[10px] text-orbit-ink-faint">connected ports</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Facilities</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-ink">{solved.facilityStates.length}</p>
              <p className="text-[10px] text-orbit-ink-faint">connected refineries</p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-[10px] font-medium text-orbit-amber">Exposed</p>
              <p className="mt-1 text-2xl font-display tabular-nums text-orbit-red">{solved.facilityStates.filter(f => f.atRisk).length}</p>
              <p className="text-[10px] text-orbit-ink-faint">refineries at risk</p>
            </div>
          </div>
          <p className="mt-3 text-[10px] text-orbit-ink-faint">
            Operational results are calculated by ORBIT&apos;s scenario engine. Network geography and presentation corridors are modeled visualization data.
          </p>
        </section>

        <header className="space-y-4 border-b border-orbit-border px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl text-orbit-ink sm:text-4xl">
                How exposed is the network?
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-orbit-ink-dim">
                <span className="font-semibold text-orbit-red">{hormuzSharePct.toFixed(0)}%</span> of
                delivered crude in this model transits Hormuz. Geography is real; operations data are
                illustrative and synthetic.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search supplier, route, port, facility, chokepoint..."
                  className="w-full border border-orbit-border bg-orbit-bg px-3 py-2 text-sm text-orbit-ink placeholder:text-orbit-ink-faint focus:border-orbit-amber focus:outline-none"
                  aria-label="Search network entities"
                />
                {searchResult && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResult(null);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-orbit-ink-faint hover:text-orbit-ink"
                  >
                    Clear
                  </button>
                )}
              </div>
              {/* Entity Filter */}
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value as EntityFilter)}
                className="border border-orbit-border bg-orbit-bg px-3 py-2 text-sm text-orbit-ink focus:border-orbit-amber focus:outline-none min-w-[160px]"
                aria-label="Filter by entity type"
              >
                <option value="all">All Entities</option>
                <option value="suppliers">Suppliers</option>
                <option value="routes">Routes</option>
                <option value="ports">Ports</option>
                <option value="storage">Storage</option>
                <option value="facilities">Refineries</option>
                <option value="demand">Demand</option>
                <option value="chokepoints">Chokepoints</option>
              </select>
            </div>
          </div>
        </header>

        <section className="relative grid min-h-[72vh] lg:grid-cols-[minmax(0,1fr)_320px] orbit-ocean-accent">
          <div className="relative min-h-[52vh] lg:min-h-[72vh]">
            <LazyOrbitMap
              network={network}
              solved={solved}
              className="absolute inset-0 h-full w-full"
              camera={{ center: [50, 18], zoom: 2.8, pitch: 10 }}
              onSelect={(sel) => {
                setSelection(sel);
                if (sel) setPanelOpen(true);
              }}
              selection={selection}
              highlightRouteIds={highlightRouteIds}
              filterStates={filterStates}
              entityFilterStates={entityFilterStates}
              showParticles
              onToggleInfoBar={() => setInfoBarVisible(v => !v)}
              infoBarVisible={infoBarVisible}
              ref={mapRef}
              controlsDisabled={mapBusy}
            />
            <MapControls
              onFocusHormuz={() => {
                if (mapBusy) return;
                setMapBusy(true);
                mapRef.current?.flyToHormuz?.();
                setTimeout(() => setMapBusy(false), 1100);
              }}
              onToggleInfoBar={() => {
                if (mapBusy) return;
                setMapBusy(true);
                setInfoBarVisible((v) => !v);
                setTimeout(() => setMapBusy(false), 400);
              }}
              onRefresh={() => {
                if (mapBusy) return;
                setMapBusy(true);
                mapRef.current?.refreshMap?.();
                setTimeout(() => setMapBusy(false), 700);
              }}
              disabled={mapBusy}
            />
            <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['disrupted', 'Disrupted'],
                  ['replacement', 'Replacement'],
                  ['blocked', 'Incompatible'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`border px-2.5 py-1 text-[9px] backdrop-blur-md touch-friendly ${
                    filter === id
                      ? 'border-orbit-amber bg-orbit-amber-soft text-orbit-amber'
                      : 'border-orbit-border bg-orbit-glass text-orbit-ink-dim'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPanelOpen((o) => !o)}
                className="border border-orbit-border bg-orbit-glass px-2.5 py-1 text-[9px] text-orbit-ink-dim backdrop-blur-md lg:hidden"
              >
                {panelOpen ? 'Hide panel' : 'Inspector'}
              </button>
            </div>
            <MapLegendBadge />
            <MapExplanation variant="network" />
          </div>

          <aside
            className={`border-t border-orbit-border bg-orbit-panel lg:border-l lg:border-t-0 ${
              panelOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between border-b border-orbit-border px-3 py-2">
              <p className="text-xs font-medium text-orbit-amber">
                Inspector
              </p>
              <button
                type="button"
                className="text-[10px] text-orbit-ink-faint lg:hidden"
                onClick={() => setPanelOpen(false)}
              >
                Hide
              </button>
            </div>
            <div className="max-h-[72vh] space-y-3 overflow-y-auto p-3">
              <MapInfoPanel
                selection={selection}
                network={network}
                solved={solved}
                onClose={() => setSelection(null)}
              />
              <div className="border border-orbit-border p-3 text-xs text-orbit-ink-dim">
                Click any element on the map to see details. Connected shipping lanes will be highlighted. Use the filter buttons above to view specific route types.
              </div>
            </div>
          </aside>
        </section>

        <div className="mx-auto max-w-[1600px] space-y-8 px-4 pb-10 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-2">
            <ConcentrationEChart title="Supplier concentration" items={supplierPie} />
            <ConcentrationEChart title="Route concentration" items={routePie} />
          </div>

          <BindingFacilityChart solved={solved} />

          <HormuzDependency
            network={network}
            supplierVolumes={supplierVolumes}
            routeVolumes={routeVolumes}
            hormuzFacilityIds={hormuzFacilityIds}
          />

          <FacilityExposure facilityStates={solved.facilityStates} />

          <InventoryExposure
            network={network}
            facilityStates={solved.facilityStates}
            transitGap={solved.transitGap}
          />

          <SlateConstraint
            network={network}
            blockedPairs={blockedPairs}
            blockedKbd={solved.transitGap.blockedByslateKbd}
            admissibleKbd={solved.transitGap.admissibleReplacementKbd}
          />

          <ExposureMatrix network={network} slateChecks={solved.slateChecks} />

          <KeyInsight
            solved={solved}
            blockedKbd={solved.transitGap.blockedByslateKbd}
            admissibleKbd={solved.transitGap.admissibleReplacementKbd}
          />

          <section className="flex flex-col gap-4 border border-orbit-border bg-orbit-panel p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-orbit-amber">
                Next step
              </p>
              <h2 className="mt-1 text-lg text-orbit-ink">Stress-test across disruption durations</h2>
            </div>
            <Link
              href="/simulate"
              className="border border-orbit-amber bg-orbit-amber px-6 py-3 text-xs font-semibold text-[var(--orbit-bg)]"
            >
              Scenario Lab
            </Link>
          </section>

          <footer className="text-xs text-orbit-ink-faint">
            Illustrative synthetic dataset — not operational data.
          </footer>
        </div>
      </div>
    </OrbitShell>
  );
}
