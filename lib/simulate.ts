/**
 * ORBIT — the simulation engine.
 *
 * A deterministic day-by-day material balance per facility:
 *
 *     inventory(d+1) = inventory(d) + arrivals(d) − run(d)
 *
 * with run curtailed when usable inventory runs out. Two thresholds are
 * tracked, and the distinction matters:
 *
 *   curtailmentDay — first day the plant cannot run to plan (soft signal)
 *   breachDay      — first day the plant falls below MINIMUM sustainable
 *                    throughput, i.e. units begin shutting down. This is DTFB.
 *
 * There is no stochastic element and no fitted model. The same inputs always
 * produce the same outputs — a property every screen depends on.
 */

import type {
  Action,
  ActionResult,
  DailyPoint,
  Facility,
  Network,
  Scenario,
  SlateCheck,
} from '@/types/orbit';
import {
  clamp,
  isCompatible,
  laneArrivalFactor,
  landedCostUsdBbl,
  REFINING_MARGIN_USD_BBL,
  RESERVE_REPLACEMENT_PREMIUM,
  spotContestationFactor,
  sum,
} from '@/lib/calculations';

/** Simulation window. Long enough to cover a 180-day closure plus recovery. */
export const HORIZON_DAYS = 260;

export interface FacilitySim {
  facility: Facility;
  requiredRunKbd: number;
  breachDay: number | null;
  curtailmentDay: number | null;
  daysOfCover: number;
  totalRequiredKbbl: number;
  totalActualKbbl: number;
  deliveredKbbl: number;
  crudeCostUsd: number;
  penaltyUsdTotal: number;
  actionCostUsd: number;
  series: DailyPoint[];
}

export interface SimResult {
  facilities: FacilitySim[];
  totalCostUsd: number;
  /** Cargo + freight + war-risk on barrels actually delivered. */
  crudeCostUsd: number;
  /** Contractual penalty accrued on unserved obligations. */
  penaltyUsdTotal: number;
  /** Cost of executing the strategy's actions. */
  actionCostUsd: number;
  /** Barrels actually landed, kbbl. */
  deliveredKbbl: number;
  actionResults: ActionResult[];
  windowDays: number;
}

/* ------------------------------------------------------------------ */
/* Action admissibility and effects                                    */
/* ------------------------------------------------------------------ */

interface ActionEffects {
  /** Extra arrivals, kbbl, indexed by day. */
  arrivals: Map<number, number>;
  /** Reduction of the withheld inventory floor, kbbl, from `floorFreeDay`. */
  floorReleaseKbbl: number;
  floorFreeDay: number;
  /** Reduction in required run rate, kbd, from `demandReliefDay`. */
  demandReliefKbd: number;
  demandReliefDay: number;
  costUsd: number;
}

const emptyEffects = (): ActionEffects => ({
  arrivals: new Map(),
  floorReleaseKbbl: 0,
  floorFreeDay: 0,
  demandReliefKbd: 0,
  demandReliefDay: 0,
  costUsd: 0,
});

/**
 * Decide whether an action is physically admissible, and clip it to what the
 * network can actually deliver. An inadmissible action contributes nothing —
 * it is never silently converted into a smaller successful one.
 */
export const evaluateAction = (
  action: Action,
  network: Network,
  scenario: Scenario,
  slateMatrix: SlateCheck[],
): ActionResult => {
  const facility = network.facilities.find((f) => f.id === action.facilityId);
  if (!facility) {
    return {
      action,
      admissible: false,
      blockedReason: `unknown facility ${action.facilityId}`,
      effectiveVolumeKbbl: 0,
    };
  }

  if (action.type === 'substitute' || action.type === 'charter') {
    const supplier = network.suppliers.find((s) => s.id === action.targetEntityId);

    if (supplier) {
      // Hard constraint: the grade must sit inside the plant's envelope.
      if (!isCompatible(slateMatrix, supplier.id, facility.id)) {
        const reason = slateMatrix.find(
          (c) => c.supplierId === supplier.id && c.facilityId === facility.id,
        )?.reason;
        return {
          action,
          admissible: false,
          blockedReason: reason ?? 'slate incompatible',
          effectiveVolumeKbbl: 0,
        };
      }

      // Second constraint: you cannot lift volume that is already committed.
      const lifted = sum(
        network.allocations
          .filter((a) => a.supplierId === supplier.id)
          .map((a) => a.volumeKbd),
      );
      const obtainableKbd =
        supplier.nominalVolumeKbd * (supplier.availabilityPct / 100);
      const headroomKbd = Math.max(0, obtainableKbd - lifted);

      if (headroomKbd <= 0) {
        return {
          action,
          admissible: false,
          blockedReason: `${supplier.grade} already lifted to contract ceiling — no incremental volume available`,
          effectiveVolumeKbbl: 0,
        };
      }

      const days = action.sustainedOverDays ?? 1;
      const availabilityFactor = scenario.altSupplierAvailPct / 100;
      const deliverableKbbl = Math.min(
        action.volumeKbbl * availabilityFactor,
        headroomKbd * days,
      );

      return {
        action,
        admissible: true,
        effectiveVolumeKbbl: deliverableKbbl,
      };
    }
    // charter against a route rather than a supplier: capacity-limited only
    const route = network.routes.find((r) => r.id === action.targetEntityId);
    if (route) {
      const used = sum(
        network.allocations
          .filter((a) => a.routeId === route.id)
          .map((a) => a.volumeKbd),
      );
      const days = action.sustainedOverDays ?? 1;
      const headroomKbbl = Math.max(0, route.capacityKbd - used) * days;
      if (headroomKbbl <= 0) {
        return {
          action,
          admissible: false,
          blockedReason: `${route.id} at capacity — no incremental lane throughput`,
          effectiveVolumeKbbl: 0,
        };
      }
      return {
        action,
        admissible: true,
        effectiveVolumeKbbl: Math.min(action.volumeKbbl, headroomKbbl),
      };
    }
    return {
      action,
      admissible: false,
      blockedReason: `unknown target ${action.targetEntityId}`,
      effectiveVolumeKbbl: 0,
    };
  }

  if (action.type === 'releaseInventory') {
    const hub = network.storageHubs.find((h) => h.id === action.targetEntityId);
    if (!hub) {
      return {
        action,
        admissible: false,
        blockedReason: `unknown storage hub ${action.targetEntityId}`,
        effectiveVolumeKbbl: 0,
      };
    }
    // Cannot release more reserve than is actually withheld there.
    const releasable = Math.min(action.volumeKbbl, hub.strategicReserveKbbl);
    if (releasable <= 0) {
      return {
        action,
        admissible: false,
        blockedReason: `${hub.name} holds no withheld reserve to release`,
        effectiveVolumeKbbl: 0,
      };
    }
    return { action, admissible: true, effectiveVolumeKbbl: releasable };
  }

  if (action.type === 'reroute' || action.type === 'deferCargo') {
    const vessel = network.vessels.find((v) => v.id === action.targetEntityId);
    if (!vessel) {
      return {
        action,
        admissible: false,
        blockedReason: `unknown vessel ${action.targetEntityId}`,
        effectiveVolumeKbbl: 0,
      };
    }
    const supplier = network.suppliers.find((s) => s.id === vessel.cargoGradeId);
    if (supplier && !isCompatible(slateMatrix, supplier.id, facility.id)) {
      const reason = slateMatrix.find(
        (c) => c.supplierId === supplier.id && c.facilityId === facility.id,
      )?.reason;
      return {
        action,
        admissible: false,
        blockedReason: reason ?? 'cargo grade incompatible with destination',
        effectiveVolumeKbbl: 0,
      };
    }
    return {
      action,
      admissible: true,
      effectiveVolumeKbbl: Math.min(action.volumeKbbl, vessel.capacityKbbl),
    };
  }

  if (action.type === 'prioritiseDemand') {
    const contract = network.demandContracts.find(
      (d) => d.id === action.targetEntityId,
    );
    if (!contract) {
      return {
        action,
        admissible: false,
        blockedReason: `unknown demand contract ${action.targetEntityId}`,
        effectiveVolumeKbbl: 0,
      };
    }
    // Only discretionary (priority 3) offtake may be shed unilaterally.
    if (contract.priority !== 3) {
      return {
        action,
        admissible: false,
        blockedReason: `${contract.customerSegment} is priority ${contract.priority} — cannot be curtailed without breach`,
        effectiveVolumeKbbl: 0,
      };
    }
    return {
      action,
      admissible: true,
      effectiveVolumeKbbl: Math.min(
        action.demandReductionKbd ?? 0,
        contract.volumeKbd,
      ),
    };
  }

  return {
    action,
    admissible: false,
    blockedReason: `unsupported action type`,
    effectiveVolumeKbbl: 0,
  };
};

const accumulateEffects = (
  results: ActionResult[],
  facilityId: string,
  windowDays: number,
  replacementCostUsdBbl: number,
): ActionEffects => {
  const eff = emptyEffects();

  for (const r of results) {
    if (!r.admissible) continue;
    if (r.action.facilityId !== facilityId) continue;

    eff.costUsd += r.action.costUsd;
    const start = Math.max(0, Math.round(r.action.leadTimeDays));

    switch (r.action.type) {
      case 'substitute':
      case 'charter': {
        const days = Math.max(1, r.action.sustainedOverDays ?? 1);
        const perDay = r.effectiveVolumeKbbl / days;
        for (let d = start; d < start + days && d < HORIZON_DAYS; d++) {
          eff.arrivals.set(d, (eff.arrivals.get(d) ?? 0) + perDay);
        }
        break;
      }
      case 'reroute':
      case 'deferCargo': {
        // A single parcel discharging over three days, as a cargo actually does.
        const perDay = r.effectiveVolumeKbbl / 3;
        for (let d = start; d < start + 3 && d < HORIZON_DAYS; d++) {
          eff.arrivals.set(d, (eff.arrivals.get(d) ?? 0) + perDay);
        }
        break;
      }
      case 'releaseInventory': {
        eff.floorReleaseKbbl += r.effectiveVolumeKbbl;
        eff.floorFreeDay = Math.max(eff.floorFreeDay, start);
        // Replacement liability: the reserve has to be bought back, into the
        // same disrupted market that made releasing it necessary.
        eff.costUsd +=
          r.effectiveVolumeKbbl *
          1000 *
          replacementCostUsdBbl *
          RESERVE_REPLACEMENT_PREMIUM;
        break;
      }
      case 'prioritiseDemand': {
        eff.demandReliefKbd += r.effectiveVolumeKbbl;
        eff.demandReliefDay = Math.max(eff.demandReliefDay, start);
        // Forfeited margin on every barrel not sold for the rest of the window.
        eff.costUsd +=
          r.effectiveVolumeKbbl *
          1000 *
          REFINING_MARGIN_USD_BBL *
          Math.max(0, windowDays - start);
        break;
      }
    }
  }

  return eff;
};

/* ------------------------------------------------------------------ */
/* The simulation                                                      */
/* ------------------------------------------------------------------ */

export const simulate = (
  network: Network,
  scenario: Scenario,
  slateMatrix: SlateCheck[],
  actions: Action[] = [],
): SimResult => {
  const actionResults = actions.map((a) =>
    evaluateAction(a, network, scenario, slateMatrix),
  );

  const windowDays = clamp(scenario.durationDays + 60, 90, HORIZON_DAYS);

  // Prevailing landed cost across the network, used to price reserve
  // replacement. Computed from the same lanes everything else is computed from.
  const replacementCostUsdBbl = (() => {
    const pairs = network.allocations
      .map((a) => ({
        supplier: network.suppliers.find((s) => s.id === a.supplierId),
        route: network.routes.find((r) => r.id === a.routeId),
        volume: a.volumeKbd,
      }))
      .filter((x) => x.supplier && x.route);
    const total = sum(pairs.map((p) => p.volume));
    if (total <= 0) return 0;
    return (
      sum(
        pairs.map(
          (p) => landedCostUsdBbl(p.supplier!, p.route!, scenario) * p.volume,
        ),
      ) / total
    );
  })();

  const facilitySims: FacilitySim[] = [];
  let totalCostUsd = 0;

  for (const facility of network.facilities) {
    const hubs = network.storageHubs.filter((h) => h.facilityId === facility.id);
    const effects = accumulateEffects(
      actionResults,
      facility.id,
      windowDays,
      replacementCostUsdBbl,
    );

    let inventory = sum(hubs.map((h) => h.currentKbbl));
    const baseFloor = sum(
      hubs.map((h) => h.minOperatingKbbl + h.strategicReserveKbbl),
    );

    const plannedRun = Math.min(
      facility.nameplateKbd,
      facility.currentRunKbd * (1 + scenario.demandDeltaPct / 100),
    );

    const lanes = network.allocations
      .filter((a) => a.facilityId === facility.id)
      .map((a) => ({
        alloc: a,
        route: network.routes.find((r) => r.id === a.routeId)!,
        supplier: network.suppliers.find((s) => s.id === a.supplierId)!,
      }))
      .filter((l) => l.route && l.supplier);

    const series: DailyPoint[] = [];
    let breachDay: number | null = null;
    let curtailmentDay: number | null = null;
    let totalRequired = 0;
    let totalActual = 0;
    let crudeCost = 0;
    let penalty = 0;
    let delivered = 0;

    for (let day = 0; day < windowDays; day++) {
      // --- arrivals -------------------------------------------------
      let arrivals = 0;
      for (const lane of lanes) {
        const factor = laneArrivalFactor(lane.route, scenario, day);
        const contested = spotContestationFactor(lane.supplier, scenario, day);
        const vol =
          lane.alloc.volumeKbd *
          factor *
          contested *
          (lane.supplier.availabilityPct / 100);
        arrivals += vol;
        crudeCost += vol * 1000 * landedCostUsdBbl(lane.supplier, lane.route, scenario);
      }
      arrivals += effects.arrivals.get(day) ?? 0;

      // --- required run --------------------------------------------
      const relief = day >= effects.demandReliefDay ? effects.demandReliefKbd : 0;
      const requiredRun = Math.max(
        facility.minimumRunKbd * 0.5,
        plannedRun - relief,
      );

      // --- usable inventory ----------------------------------------
      const floor =
        day >= effects.floorFreeDay
          ? Math.max(0, baseFloor - effects.floorReleaseKbbl)
          : baseFloor;

      // Tank capacity is a real ceiling: barrels that will not fit do not land.
      const capacity = sum(hubs.map((h) => h.capacityKbbl));
      const landed = Math.min(arrivals, Math.max(0, capacity - inventory));

      const usable = inventory + landed - floor;
      const actualRun = clamp(Math.min(requiredRun, Math.max(0, usable)), 0, requiredRun);

      inventory = Math.max(0, inventory + landed - actualRun);
      delivered += landed;

      if (curtailmentDay === null && actualRun < requiredRun - 0.01) {
        curtailmentDay = day;
      }
      if (breachDay === null && actualRun < facility.minimumRunKbd - 0.01) {
        breachDay = day;
      }

      totalRequired += requiredRun;
      totalActual += actualRun;

      // Penalty accrues only on obligations the shortfall actually touches.
      if (actualRun < requiredRun - 0.01) {
        const shortfallShare = (requiredRun - actualRun) / Math.max(1, requiredRun);
        const contracts = network.demandContracts.filter(
          (d) => d.facilityId === facility.id,
        );
        penalty += sum(
          contracts.map((c) => c.penaltyUsdDay * shortfallShare * (4 - c.priority) / 3),
        );
      }

      series.push({
        day,
        arrivalsKbbl: landed,
        runKbd: actualRun,
        inventoryKbbl: inventory,
        usableInventoryKbbl: Math.max(0, inventory - floor),
      });
    }

    const startUsable = Math.max(
      0,
      sum(hubs.map((h) => h.currentKbbl)) - baseFloor,
    );

    facilitySims.push({
      facility,
      requiredRunKbd: plannedRun,
      breachDay,
      curtailmentDay,
      daysOfCover: plannedRun > 0 ? startUsable / plannedRun : 0,
      totalRequiredKbbl: totalRequired,
      totalActualKbbl: totalActual,
      deliveredKbbl: delivered,
      crudeCostUsd: crudeCost,
      penaltyUsdTotal: penalty,
      actionCostUsd: effects.costUsd,
      series,
    });

    totalCostUsd += crudeCost + penalty + effects.costUsd;
  }

  return {
    facilities: facilitySims,
    totalCostUsd,
    crudeCostUsd: sum(facilitySims.map((f) => f.crudeCostUsd)),
    penaltyUsdTotal: sum(facilitySims.map((f) => f.penaltyUsdTotal)),
    actionCostUsd: sum(facilitySims.map((f) => f.actionCostUsd)),
    deliveredKbbl: sum(facilitySims.map((f) => f.deliveredKbbl)),
    actionResults,
    windowDays,
  };
};
