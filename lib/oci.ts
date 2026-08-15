/**
 * ORBIT Continuity Index (OCI), 0–100.
 *
 * ⚠ This is a product metric proposed by ORBIT. It is not an industry standard,
 * it is not externally validated, and it must always be presented as such.
 *
 * It measures STRUCTURAL resilience — how well the network is arranged — as
 * distinct from Days to First Breach, which measures the live consequence of
 * the current disruption. A network can score well and still be in trouble
 * today; a network can score badly and be fine until the next event.
 *
 * Four dimensions, 0–25 each.
 */

import type { Network, OciBreakdown, SlateCheck, TransitGap } from '@/types/orbit';
import { clamp, diversityScore, sum } from '@/lib/calculations';

export interface OciResult {
  oci: number;
  breakdown: OciBreakdown;
  notes: string[];
}

export const computeOci = (
  network: Network,
  slateMatrix: SlateCheck[],
  transitGap: TransitGap,
  weightedDaysOfCover: number,
): OciResult => {
  const notes: string[] = [];

  /* --- 1. Route diversity ------------------------------------------ */
  // Concentration of delivered volume across corridors, not across lanes: five
  // lanes through one strait is one point of failure, not five.
  const corridors = ['hormuz', 'redSea', 'capeOfGoodHope', 'suez', 'pipeline'];
  const corridorVolumes = corridors.map((c) =>
    sum(
      network.allocations
        .filter(
          (a) => network.routes.find((r) => r.id === a.routeId)?.corridor === c,
        )
        .map((a) => a.volumeKbd),
    ),
  );
  const routeDiversity = 25 * diversityScore(corridorVolumes, corridors.length);
  const total = sum(corridorVolumes);
  const hormuzShare = total > 0 ? (corridorVolumes[0] / total) * 100 : 0;
  notes.push(`${hormuzShare.toFixed(0)}% of delivered volume routes through a single corridor`);

  /* --- 2. Supplier diversity --------------------------------------- */
  // Only volume from suppliers compatible with at least one facility counts.
  // A supplier whose crude nobody can process is not diversification.
  const usableSuppliers = network.suppliers.filter((s) =>
    slateMatrix.some((c) => c.supplierId === s.id && c.compatible),
  );
  const supplierVolumes = usableSuppliers.map((s) =>
    sum(
      network.allocations
        .filter((a) => a.supplierId === s.id)
        .map((a) => a.volumeKbd),
    ),
  );
  const supplierDiversity =
    25 * diversityScore(supplierVolumes, Math.max(2, network.suppliers.length));
  const excluded = network.suppliers.length - usableSuppliers.length;
  if (excluded > 0) {
    notes.push(`${excluded} supplier grade(s) processable by no facility in the network`);
  }

  /* --- 3. Inventory coverage --------------------------------------- */
  // Scored against the transit gap, NOT against average consumption. Cover
  // sized to normal demand tells you nothing about surviving a substitution.
  const requirement = Math.max(1, transitGap.transitGapDays * 1.5);
  const inventoryCoverage = 25 * clamp(weightedDaysOfCover / requirement, 0, 1);
  notes.push(
    `${weightedDaysOfCover.toFixed(0)} days cover against a ${transitGap.transitGapDays.toFixed(0)}-day transit gap`,
  );

  /* --- 4. Structural dependency ------------------------------------ */
  // Penalties for load-bearing single points: single-berth discharge, lanes
  // running near capacity, and reliance on physically fragile infrastructure.
  const dischargePorts = network.ports.filter((p) =>
    network.facilities.some((f) => f.inboundPortId === p.id),
  );
  const singleBerthVolume = sum(
    network.allocations
      .filter((a) => {
        const route = network.routes.find((r) => r.id === a.routeId);
        const port = dischargePorts.find((p) => p.id === route?.destPortId);
        return port?.isSingleBerth ?? false;
      })
      .map((a) => a.volumeKbd),
  );
  const singleBerthShare = total > 0 ? singleBerthVolume / total : 0;

  const strainedLanes = network.routes.filter((r) => {
    const used = sum(
      network.allocations.filter((a) => a.routeId === r.id).map((a) => a.volumeKbd),
    );
    return r.capacityKbd > 0 && used / r.capacityKbd > 0.65;
  }).length;
  const strainShare = clamp(strainedLanes / Math.max(1, network.routes.length), 0, 1);

  const structuralDependency =
    25 * clamp(1 - (singleBerthShare * 0.6 + strainShare * 0.4), 0, 1);
  if (singleBerthShare > 0.2) {
    notes.push(
      `${(singleBerthShare * 100).toFixed(0)}% of volume discharges through a single-berth facility`,
    );
  }

  const breakdown: OciBreakdown = {
    routeDiversity: Math.round(routeDiversity * 10) / 10,
    supplierDiversity: Math.round(supplierDiversity * 10) / 10,
    inventoryCoverage: Math.round(inventoryCoverage * 10) / 10,
    structuralDependency: Math.round(structuralDependency * 10) / 10,
  };

  const oci =
    Math.round(
      (breakdown.routeDiversity +
        breakdown.supplierDiversity +
        breakdown.inventoryCoverage +
        breakdown.structuralDependency) *
        10,
    ) / 10;

  return { oci, breakdown, notes };
};
