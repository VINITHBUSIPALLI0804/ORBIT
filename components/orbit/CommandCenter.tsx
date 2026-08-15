'use client';

import { useMemo } from 'react';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { useDecisionRecord } from '@/lib/decisionVault';

import OrbitShell from '@/components/orbit/OrbitShell';
import CommandHeader from '@/components/orbit/CommandHeader';
import CommandPrimary from '@/components/orbit/CommandPrimary';
import NetworkHealthStrip from '@/components/orbit/NetworkHealthStrip';
import FacilityStatus from '@/components/orbit/FacilityStatus';
import ActiveConstraint from '@/components/orbit/ActiveConstraint';
import CommandTransitGap from '@/components/orbit/CommandTransitGap';
import SupplyExposure from '@/components/orbit/SupplyExposure';
import CommandResponse from '@/components/orbit/CommandResponse';
import CommandAlerts from '@/components/orbit/CommandAlerts';
import OrbitReadout from '@/components/orbit/OrbitReadout';
import CommandActions from '@/components/orbit/CommandActions';

/**
 * Command Center — "Where are we?"
 *
 * Operational home for the decision-maker.
 * The one solve() call uses baseline 90-day scenario:
 * every metric is pure SolvedState or the session decision record.
 */
export default function CommandCenter() {
  const solved = useMemo(() => solve(network, baselineScenario), []);
  const record = useDecisionRecord();

  return (
    <OrbitShell
      title="Command Center"
      scenarioContext="Baseline · 90-Day Closure"
    >
      <div className="space-y-8 sm:space-y-10">
        {/* MASTHEAD CONTEXT */}
        <CommandHeader solved={solved} />

        {/* PRIMARY SITUATION SCAN: DTFB HERO + HEALTH METRICS */}
        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <CommandPrimary solved={solved} />
          </div>
          <div className="lg:col-span-7 flex flex-col">
            <NetworkHealthStrip solved={solved} />
          </div>
        </div>

        {/* FACILITY STATUS REGISTER & BINDING CONSTRAINT */}
        <div className="grid gap-4 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <FacilityStatus solved={solved} />
          </div>
          <div className="lg:col-span-5">
            <ActiveConstraint solved={solved} />
          </div>
        </div>

        {/* THE TRANSIT GAP & SUPPLY CONCENTRATION */}
        <div className="grid gap-4 lg:grid-cols-2 items-start">
          <CommandTransitGap solved={solved} />
          <SupplyExposure network={network} solved={solved} />
        </div>

        {/* CURRENT RESPONSE / DECISION STATUS */}
        <CommandResponse record={record} solved={solved} />

        {/* OPERATIONAL ALERTS */}
        <CommandAlerts network={network} solved={solved} />

        {/* EXECUTIVE READOUT */}
        <OrbitReadout solved={solved} />

        {/* DECISION JOURNEY ACTION RAIL */}
        <CommandActions record={record} />

        {/* DATA HONESTY FOOTER */}
        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint space-y-1">
          <p>
            Illustrative synthetic dataset — not operational data. Deterministic
            constrained strategy scoring; no trained model, no external calls.
          </p>
          <p>
            Prototype decision records live in client session state only.
          </p>
        </footer>
      </div>
    </OrbitShell>
  );
}
