/**
 * ORBIT — network validation.
 *
 * A dataset that contradicts itself is worse than a missing feature: it makes
 * every screen a liability. This runs the invariants that must hold before any
 * number is displayed.
 *
 * ERRORS are contradictions (the data cannot be true).
 * WARNINGS are conditions worth surfacing but legitimately true (e.g. a lane at
 * its ceiling — that is a finding, not a bug).
 */

import type { Network } from '@/types/orbit';
import { buildSlateMatrix, checkSlate, sum } from '@/lib/calculations';

export interface ValidationIssue {
  code: string;
  message: string;
  entityId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  checksRun: number;
}

export const validate = (network: Network): ValidationResult => {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  let checksRun = 0;

  const err = (code: string, message: string, entityId?: string) =>
    errors.push({ code, message, entityId });
  const warn = (code: string, message: string, entityId?: string) =>
    warnings.push({ code, message, entityId });

  /* --- required entities ------------------------------------------ */
  checksRun++;
  const required: Array<[string, unknown[]]> = [
    ['suppliers', network.suppliers],
    ['routes', network.routes],
    ['ports', network.ports],
    ['facilities', network.facilities],
    ['storageHubs', network.storageHubs],
    ['allocations', network.allocations],
    ['scenarios', network.scenarios],
    ['strategyTemplates', network.strategyTemplates],
  ];
  for (const [name, list] of required) {
    if (!list || list.length === 0) err('MISSING_ENTITY', `No ${name} defined`);
  }

  const portIds = new Set(network.ports.map((p) => p.id));
  const supplierIds = new Set(network.suppliers.map((s) => s.id));
  const routeIds = new Set(network.routes.map((r) => r.id));
  const facilityIds = new Set(network.facilities.map((f) => f.id));
  const hubIds = new Set(network.storageHubs.map((h) => h.id));
  const vesselIds = new Set(network.vessels.map((v) => v.id));
  const contractIds = new Set(network.demandContracts.map((d) => d.id));

  /* --- referential integrity --------------------------------------- */
  checksRun++;
  for (const r of network.routes) {
    if (!portIds.has(r.originPortId))
      err('BAD_REF', `Route ${r.id} origin port ${r.originPortId} not found`, r.id);
    if (!portIds.has(r.destPortId))
      err('BAD_REF', `Route ${r.id} destination port ${r.destPortId} not found`, r.id);
  }
  for (const v of network.vessels) {
    if (!supplierIds.has(v.cargoGradeId))
      err('BAD_REF', `Vessel ${v.id} cargo grade ${v.cargoGradeId} not found`, v.id);
    if (!portIds.has(v.originPortId) || !portIds.has(v.destPortId))
      err('BAD_REF', `Vessel ${v.id} references an unknown port`, v.id);
  }
  for (const h of network.storageHubs) {
    if (!facilityIds.has(h.facilityId))
      err('BAD_REF', `Storage hub ${h.id} facility ${h.facilityId} not found`, h.id);
  }
  for (const f of network.facilities) {
    if (!portIds.has(f.inboundPortId))
      err('BAD_REF', `Facility ${f.id} inbound port ${f.inboundPortId} not found`, f.id);
  }
  for (const d of network.demandContracts) {
    if (!facilityIds.has(d.facilityId))
      err('BAD_REF', `Demand contract ${d.id} facility ${d.facilityId} not found`, d.id);
  }
  for (const a of network.allocations) {
    if (!supplierIds.has(a.supplierId))
      err('BAD_REF', `Allocation ${a.id} supplier ${a.supplierId} not found`, a.id);
    if (!routeIds.has(a.routeId))
      err('BAD_REF', `Allocation ${a.id} route ${a.routeId} not found`, a.id);
    if (!facilityIds.has(a.facilityId))
      err('BAD_REF', `Allocation ${a.id} facility ${a.facilityId} not found`, a.id);
  }
  for (const t of network.strategyTemplates) {
    for (const ac of t.actions) {
      if (!facilityIds.has(ac.facilityId))
        err('BAD_REF', `Action ${ac.id} facility ${ac.facilityId} not found`, ac.id);
      const known =
        supplierIds.has(ac.targetEntityId) ||
        routeIds.has(ac.targetEntityId) ||
        hubIds.has(ac.targetEntityId) ||
        vesselIds.has(ac.targetEntityId) ||
        contractIds.has(ac.targetEntityId);
      if (!known)
        err('BAD_REF', `Action ${ac.id} target ${ac.targetEntityId} not found`, ac.id);
    }
  }
  for (const al of network.alerts) {
    const known =
      facilityIds.has(al.entityRef) ||
      routeIds.has(al.entityRef) ||
      portIds.has(al.entityRef) ||
      supplierIds.has(al.entityRef) ||
      vesselIds.has(al.entityRef);
    if (!known) err('BAD_REF', `Alert ${al.id} entityRef ${al.entityRef} not found`, al.id);
  }

  /* --- routing coherence ------------------------------------------- */
  checksRun++;
  for (const a of network.allocations) {
    const route = network.routes.find((r) => r.id === a.routeId);
    const facility = network.facilities.find((f) => f.id === a.facilityId);
    if (route && facility && route.destPortId !== facility.inboundPortId) {
      err(
        'ROUTING',
        `Allocation ${a.id} delivers via ${route.id} to ${route.destPortId}, but ${facility.name} discharges at ${facility.inboundPortId}`,
        a.id,
      );
    }
    const supplier = network.suppliers.find((s) => s.id === a.supplierId);
    if (route && supplier && route.corridor !== supplier.corridor) {
      warn(
        'CORRIDOR_MISMATCH',
        `Allocation ${a.id}: ${supplier.name} is a ${supplier.corridor} supplier routed on a ${route.corridor} lane`,
        a.id,
      );
    }
  }

  /* --- supplier availability --------------------------------------- */
  checksRun++;
  for (const s of network.suppliers) {
    const lifted = sum(
      network.allocations.filter((a) => a.supplierId === s.id).map((a) => a.volumeKbd),
    );
    const obtainable = s.nominalVolumeKbd * (s.availabilityPct / 100);
    if (lifted > obtainable + 1e-6) {
      err(
        'SUPPLY_EXCEEDED',
        `${s.name}: ${lifted.toFixed(0)} kbd allocated exceeds ${obtainable.toFixed(0)} kbd obtainable`,
        s.id,
      );
    } else if (lifted > 0 && lifted >= obtainable - 1e-6) {
      warn(
        'SUPPLY_AT_CEILING',
        `${s.name} fully lifted — no incremental headroom for substitution`,
        s.id,
      );
    }
  }

  /* --- route capacity ---------------------------------------------- */
  checksRun++;
  for (const r of network.routes) {
    const used = sum(
      network.allocations.filter((a) => a.routeId === r.id).map((a) => a.volumeKbd),
    );
    if (used > r.capacityKbd + 1e-6) {
      err(
        'ROUTE_CAPACITY',
        `Route ${r.id}: ${used.toFixed(0)} kbd allocated exceeds ${r.capacityKbd} kbd capacity`,
        r.id,
      );
    }
    if (r.capacityKbd <= 0) err('NEGATIVE_CAPACITY', `Route ${r.id} has non-positive capacity`, r.id);
    const declared = r.capacityKbd > 0 ? (used / r.capacityKbd) * 100 : 0;
    if (Math.abs(declared - r.utilisationPct) > 1.0) {
      warn(
        'UTILISATION_DRIFT',
        `Route ${r.id} declares ${r.utilisationPct}% utilisation; allocations imply ${declared.toFixed(1)}%`,
        r.id,
      );
    }
  }

  /* --- storage integrity ------------------------------------------- */
  checksRun++;
  for (const h of network.storageHubs) {
    if (h.currentKbbl < 0 || h.capacityKbbl < 0 || h.minOperatingKbbl < 0)
      err('NEGATIVE_INVENTORY', `Storage hub ${h.id} has a negative volume`, h.id);
    if (h.currentKbbl > h.capacityKbbl)
      err(
        'STORAGE_EXCEEDED',
        `${h.name}: ${h.currentKbbl} kbbl held exceeds ${h.capacityKbbl} kbbl capacity`,
        h.id,
      );
    if (h.minOperatingKbbl + h.strategicReserveKbbl > h.currentKbbl)
      warn(
        'NO_WORKING_VOLUME',
        `${h.name}: heel plus withheld reserve leaves no working volume`,
        h.id,
      );
    for (const g of h.gradesHeld) {
      if (!supplierIds.has(g))
        err('BAD_REF', `Storage hub ${h.id} holds unknown grade ${g}`, h.id);
    }
  }

  /* --- facility integrity ------------------------------------------ */
  checksRun++;
  for (const f of network.facilities) {
    if (f.currentRunKbd > f.nameplateKbd)
      err(
        'RUN_EXCEEDS_NAMEPLATE',
        `${f.name}: run ${f.currentRunKbd} kbd exceeds nameplate ${f.nameplateKbd} kbd`,
        f.id,
      );
    if (f.minimumRunKbd > f.currentRunKbd)
      err(
        'BELOW_MINIMUM',
        `${f.name}: current run ${f.currentRunKbd} kbd is below minimum ${f.minimumRunKbd} kbd but is not flagged at risk`,
        f.id,
      );
    if (f.minimumRunKbd <= 0 || f.nameplateKbd <= 0)
      err('NEGATIVE_CAPACITY', `${f.name} has non-positive capacity`, f.id);
    if (f.slateEnvelope.apiMin >= f.slateEnvelope.apiMax)
      err('BAD_ENVELOPE', `${f.name} has an inverted API envelope`, f.id);

    const supplied = sum(
      network.allocations.filter((a) => a.facilityId === f.id).map((a) => a.volumeKbd),
    );
    if (Math.abs(supplied - f.currentRunKbd) > 0.5) {
      err(
        'MATERIAL_IMBALANCE',
        `${f.name}: allocations total ${supplied.toFixed(0)} kbd against a run rate of ${f.currentRunKbd} kbd`,
        f.id,
      );
    }
    if (!network.storageHubs.some((h) => h.facilityId === f.id))
      err('NO_STORAGE', `${f.name} has no storage hub`, f.id);
  }

  /* --- slate compatibility of the baseline plan --------------------- */
  checksRun++;
  for (const a of network.allocations) {
    const supplier = network.suppliers.find((s) => s.id === a.supplierId);
    const facility = network.facilities.find((f) => f.id === a.facilityId);
    if (!supplier || !facility) continue;
    const check = checkSlate(supplier, facility);
    if (!check.compatible) {
      err(
        'SLATE_INCOMPATIBLE',
        `Baseline plan is physically impossible — ${check.reason}`,
        a.id,
      );
    }
  }

  /* --- the network must contain a genuine substitution blocker ------ */
  checksRun++;
  const matrix = buildSlateMatrix(network);
  if (!matrix.some((c) => !c.compatible)) {
    warn(
      'NO_BLOCKED_SUBSTITUTION',
      'Every grade is processable everywhere — the slate constraint has no teeth in this dataset',
    );
  }

  /* --- scenarios ---------------------------------------------------- */
  checksRun++;
  const baselines = network.scenarios.filter((s) => s.isBaseline);
  if (baselines.length !== 1)
    err('BASELINE', `Expected exactly one baseline scenario, found ${baselines.length}`);
  for (const s of network.scenarios) {
    if (s.durationDays < 0 || s.freightIndex <= 0 || s.warRiskPct < 0)
      err('BAD_SCENARIO', `Scenario ${s.id} has an out-of-range parameter`, s.id);
    if (s.altSupplierAvailPct < 0 || s.altSupplierAvailPct > 100)
      err('BAD_SCENARIO', `Scenario ${s.id} availability outside 0–100`, s.id);
  }

  /* --- ledger ------------------------------------------------------- */
  checksRun++;
  const templateIds = new Set(network.strategyTemplates.map((t) => t.id));
  for (const l of network.ledger) {
    if (!templateIds.has(l.recommendationId))
      err('BAD_REF', `Ledger ${l.id} references unknown strategy ${l.recommendationId}`, l.id);
  }

  return { valid: errors.length === 0, errors, warnings, checksRun };
};

export default validate;
