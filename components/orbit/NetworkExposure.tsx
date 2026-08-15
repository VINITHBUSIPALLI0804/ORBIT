'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { sum } from '@/lib/calculations';

import OrbitShell from '@/components/orbit/OrbitShell';
import NetworkOverview from '@/components/orbit/NetworkOverview';
import HormuzDependency from '@/components/orbit/HormuzDependency';
import SupplierConcentration from '@/components/orbit/SupplierConcentration';
import RouteConcentration from '@/components/orbit/RouteConcentration';
import FacilityExposure from '@/components/orbit/FacilityExposure';
import InventoryExposure from '@/components/orbit/InventoryExposure';
import SlateConstraint from '@/components/orbit/SlateConstraint';
import ExposureMatrix from '@/components/orbit/ExposureMatrix';
import KeyInsight from '@/components/orbit/KeyInsight';

/**
 * Network & Exposure — "Why are we exposed?"
 *
 * Traces exposure through the physical topology:
 * SUPPLIERS → ROUTES → PORTS / STORAGE → REFINERIES → DEMAND.
 */
export default function NetworkExposure() {
  const scenario = baselineScenario;
  const solved = useMemo(() => solve(network, scenario), [scenario]);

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

  const stateByName = useMemo(
    () => new Map(solved.facilityStates.map((f) => [f.facilityId, f])),
    [solved.facilityStates],
  );

  const blockedPairs = useMemo(
    () => solved.slateChecks.filter((c) => !c.compatible),
    [solved.slateChecks],
  );

  return (
    <OrbitShell
      title="Network & Exposure"
      scenarioContext="Baseline · 90-Day Closure"
    >
      <div className="space-y-12 sm:space-y-16">
        {/* MASTHEAD HEADER */}
        <header className="border-b border-orbit-border pb-6">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" aria-hidden="true" />
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint">
              STRUCTURAL VULNERABILITY · STAGE 02
            </p>
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-orbit-ink">
            Why are we exposed?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-3xl">
            Hormuz disruption concentrates exposure across single-corridor routes, supplier contracts,
            and refinery metallurgical constraints. <span className="text-orbit-red font-semibold">{hormuzSharePct.toFixed(0)}%</span> of
            delivered network crude transits a single choke point, and replacement grades that refiners
            cannot process remain unusable at the gate.
          </p>
        </header>

        {/* 1. SYSTEMS TOPOLOGY DIAGRAM */}
        <NetworkOverview
          network={network}
          supplierVolumes={supplierVolumes}
          routeVolumes={routeVolumes}
          totalAllocated={totalAllocated}
          stateByName={stateByName}
        />

        {/* 2. HORMUZ PROPAGATION FLOW */}
        <HormuzDependency
          network={network}
          supplierVolumes={supplierVolumes}
          routeVolumes={routeVolumes}
          hormuzFacilityIds={hormuzFacilityIds}
        />

        {/* 3. CONCENTRATION MATRICES (SUPPLIERS & ROUTES) */}
        <div className="grid gap-8 lg:grid-cols-2">
          <SupplierConcentration
            network={network}
            supplierVolumes={supplierVolumes}
            totalAllocated={totalAllocated}
            solverDiversity={solved.ociBreakdown.supplierDiversity}
          />
          <RouteConcentration
            network={network}
            routeVolumes={routeVolumes}
            solverDiversity={solved.ociBreakdown.routeDiversity}
          />
        </div>

        {/* 4. FACILITY EXPOSURE REGISTER */}
        <FacilityExposure facilityStates={solved.facilityStates} />

        {/* 5. INVENTORY BUFFER VS TRANSIT GAP */}
        <InventoryExposure
          network={network}
          facilityStates={solved.facilityStates}
          transitGap={solved.transitGap}
        />

        {/* 6. REFINERY SLATE CONSTRAINTS */}
        <SlateConstraint
          network={network}
          blockedPairs={blockedPairs}
          blockedKbd={solved.transitGap.blockedByslateKbd}
          admissibleKbd={solved.transitGap.admissibleReplacementKbd}
        />

        {/* 7. FULL MATRIX GRID */}
        <ExposureMatrix network={network} slateChecks={solved.slateChecks} />

        {/* 8. KEY STRUCTURAL INSIGHT */}
        <KeyInsight
          solved={solved}
          blockedKbd={solved.transitGap.blockedByslateKbd}
          admissibleKbd={solved.transitGap.admissibleReplacementKbd}
        />

        {/* 9. NEXT-STEP TRANSITION */}
        <section aria-label="Progress to simulation" className="border-t border-orbit-border pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border border-orbit-border bg-orbit-panel p-6 sm:p-7">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orbit-amber">
                NEXT OPERATIONAL STEP
              </p>
              <h2 className="text-lg font-medium text-orbit-ink mt-1">
                Stress-test this exposure across disruption durations
              </h2>
              <p className="text-xs sm:text-sm text-orbit-ink-dim mt-1 max-w-xl">
                Network exposure explains why the system breaks; the Scenario Lab allows you to test
                30, 60, 90, and 180-day disruption envelopes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/simulate"
                className="border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 transition-colors"
              >
                Stress Scenarios (Stage 03) →
              </Link>
            </div>
          </div>
        </section>

        {/* DATA HONESTY FOOTER */}
        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint">
          Illustrative synthetic dataset — not operational data. Deterministic constrained strategy
          scoring; no trained model, no external calls.
        </footer>
      </div>
    </OrbitShell>
  );
}
