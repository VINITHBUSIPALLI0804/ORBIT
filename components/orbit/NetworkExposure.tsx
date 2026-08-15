'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { sum } from '@/lib/calculations';

import OrbitShell from '@/components/orbit/OrbitShell';
import LazyOrbitMap, { type MapSelection } from '@/components/map/LazyOrbitMap';
import MapInfoPanel from '@/components/map/MapInfoPanel';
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

/**
 * Network & Exposure — real geographic intelligence centerpiece.
 */
export default function NetworkExposure() {
  const scenario = baselineScenario;
  const solved = useMemo(() => solve(network, scenario), [scenario]);
  const [selection, setSelection] = useState<MapSelection>(null);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [panelOpen, setPanelOpen] = useState(true);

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
    return undefined;
  }, [selection]);

  const filterStates =
    filter === 'all'
      ? undefined
      : ([filter] as Array<'disrupted' | 'replacement' | 'blocked'>);

  const supplierPie = network.suppliers.map((s) => ({
    name: s.grade,
    value: supplierVolumes.get(s.id) ?? 0,
  }));

  const routePie = network.routes.map((r) => ({
    name: r.id,
    value: routeVolumes.get(r.id) ?? 0,
  }));

  return (
    <OrbitShell
      title="Network & Exposure"
      scenarioContext="Baseline · 90-Day Closure"
      atmosphere={false}
    >
      <div className="-mx-4 -mt-8 space-y-8 sm:-mx-6 sm:-mt-10 lg:-mx-8">
        <header className="space-y-4 border-b border-orbit-border px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-medium tracking-wide text-orbit-ink-faint">
              Network exposure
            </p>
            <h1 className="mt-1 font-display text-3xl text-orbit-ink sm:text-4xl">
              How exposed is the network?
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-orbit-ink-dim">
              <span className="font-semibold text-orbit-red">{hormuzSharePct.toFixed(0)}%</span> of
              delivered crude in this model transits Hormuz. Geography is real; operations data are
              illustrative and synthetic.
            </p>
          </div>
          <DecisionClarity
            situation={`${hormuzSharePct.toFixed(0)}% of delivered crude depends on Hormuz under the baseline allocation.`}
            means="When Hormuz is unavailable, cargo must take longer alternative corridors — creating a transit gap that inventory must cover."
            atRisk={`First breach is projected in ${
              solved.daysToFirstBreach !== null
                ? formatDaysWhole(solved.daysToFirstBreach)
                : '—'
            } if no additional response is approved.`}
            suggests="Use the map to inspect disrupted (red), replacement (amber), and blocked (gray) routes, then continue to Scenario and Decision."
          />
          <p className="flex flex-wrap items-center gap-2 text-xs text-orbit-ink-dim">
            <span>Map legend: green active · red disrupted · amber replacement · gray blocked</span>
            <ExplainTip metric="transitGap" />
          </p>
        </header>

        <section className="relative grid min-h-[72vh] lg:grid-cols-[minmax(0,1fr)_320px]">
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
              showParticles
            />
            <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['disrupted', 'Disrupted'],
                  ['replacement', 'Replacement'],
                  ['blocked', 'Blocked'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] backdrop-blur-md ${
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
                className="border border-orbit-border bg-orbit-glass px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-dim backdrop-blur-md lg:hidden"
              >
                {panelOpen ? 'Hide panel' : 'Inspector'}
              </button>
            </div>
          </div>

          <aside
            className={`border-t border-orbit-border bg-orbit-panel lg:border-l lg:border-t-0 ${
              panelOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between border-b border-orbit-border px-3 py-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-amber">
                Inspector
              </p>
              <button
                type="button"
                className="font-mono text-[9px] uppercase text-orbit-ink-faint lg:hidden"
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
                Select a node to highlight connected shipping lanes. GREEN active · RED disrupted ·
                AMBER replacement · GRAY blocked.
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
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orbit-amber">
                Next step
              </p>
              <h2 className="mt-1 text-lg text-orbit-ink">Stress-test across disruption durations</h2>
            </div>
            <Link
              href="/simulate"
              className="border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--orbit-bg)]"
            >
              Scenario Lab →
            </Link>
          </section>

          <footer className="text-xs text-orbit-ink-faint">
            Illustrative synthetic dataset — not operational data. Deterministic constrained
            strategy scoring; no trained model, no external calls.
          </footer>
        </div>
      </div>
    </OrbitShell>
  );
}
