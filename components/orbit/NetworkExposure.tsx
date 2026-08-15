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
 * Network & Exposure — "WHY is the network exposed?"
 *
 * Every number on this screen comes from network.ts or solve(). Nothing is
 * recomputed as a new business figure: supplier/route volumes are the existing
 * allocations regrouped, facility exposure is SolvedState verbatim, and the
 * slate constraints are solve()'s own slateChecks. The narrative is derived
 * here from those numbers, never authored around invented ones.
 */
export default function NetworkExposure() {
  const scenario = baselineScenario;

  const solved = useMemo(() => solve(network, scenario), [scenario]);

  // Existing allocations regrouped — no new business numbers.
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
      links={[
        { href: '/command', label: 'Command Center' },
        { href: '/simulate', label: 'Scenario Lab' },
        { href: '/decide', label: 'Decision Engine' },
        { href: '/ledger', label: 'Continuity Ledger' },
      ]}
    >
      <div className="space-y-12 sm:space-y-16">
        <header className="space-y-1.5 border-b border-orbit-border pb-6">
          <h1 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink">
            Network & Exposure
          </h1>
          <p className="text-sm text-orbit-ink-dim">90-day Hormuz disruption</p>
          <p className="max-w-3xl pt-2 text-sm leading-relaxed text-orbit-ink-dim">
            Hormuz disruption concentrates exposure across routes, suppliers and
            refinery slate constraints. {hormuzSharePct.toFixed(0)}% of delivered
            volume transits a single corridor, and replacement grades the
            refineries cannot process stay stranded at the gate.
          </p>
        </header>

        <NetworkOverview
          network={network}
          supplierVolumes={supplierVolumes}
          routeVolumes={routeVolumes}
          totalAllocated={totalAllocated}
          stateByName={stateByName}
        />

        <HormuzDependency
          network={network}
          supplierVolumes={supplierVolumes}
          routeVolumes={routeVolumes}
          hormuzFacilityIds={hormuzFacilityIds}
        />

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

        <div className="border-t border-orbit-border pt-8">
          <p className="max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
            Network exposure explains the consequence; the Decision Engine turns
            it into a plan the human can amend and approve.
          </p>
          <Link
            href="/decide"
            className="mt-4 inline-block border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            Explore response →
          </Link>
        </div>

        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint">
          Illustrative synthetic dataset — not operational data. Deterministic
          constrained strategy scoring; no trained model, no external calls.
        </footer>
      </div>
    </OrbitShell>
  );
}
