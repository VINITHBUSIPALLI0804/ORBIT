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
 * Command Center — "where does the network stand RIGHT NOW?"
 *
 * A VIEW over existing intelligence, not a second source of truth. The one
 * solve() call below is the same solver, same scenario, same data the Scenario
 * Lab and Decision Engine use; every number on this screen is either that
 * SolvedState or the session decision record. Nothing here recomputes a
 * business figure, and nothing invents one.
 */
export default function CommandCenter() {
  // One solve for the default (baseline 90-day) scenario — the exact call the
  // Scenario Lab and Decision Engine use, so values cannot drift between
  // screens.
  const solved = useMemo(() => solve(network, baselineScenario), []);

  // Session decision state is external state (sessionStorage), read through
  // useSyncExternalStore so the first client render matches the server's empty
  // state and no setState-in-effect is needed.
  const record = useDecisionRecord();

  return (
    <OrbitShell
      title="Command Center"
      links={[
        { href: '/network', label: 'Network & Exposure' },
        { href: '/simulate', label: 'Scenario Lab' },
        { href: '/decide', label: 'Decision Engine' },
        { href: '/ledger', label: 'Continuity Ledger' },
      ]}
    >
      <div className="space-y-4">
        <CommandHeader solved={solved} />

        {/* STATUS → TIME TO FAILURE → NETWORK COVERAGE */}
        <div className="grid gap-4 lg:grid-cols-2">
          <CommandPrimary solved={solved} />
          <NetworkHealthStrip solved={solved} />
        </div>

        {/* ACTIVE CONSTRAINTS → SUPPLY / INVENTORY EXPOSURE */}
        <div className="grid gap-4 lg:grid-cols-2">
          <FacilityStatus solved={solved} />
          <ActiveConstraint solved={solved} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <CommandTransitGap solved={solved} />
          <SupplyExposure network={network} solved={solved} />
        </div>

        {/* CURRENT RESPONSE → DECISION STATUS */}
        <CommandResponse record={record} solved={solved} />

        <CommandAlerts network={network} solved={solved} />

        <OrbitReadout solved={solved} />

        <CommandActions record={record} />

        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint">
          Illustrative synthetic dataset — not operational data. Deterministic
          constrained strategy scoring; no trained model, no external calls.
          Prototype decision records live in this session&apos;s client state only.
        </footer>
      </div>
    </OrbitShell>
  );
}
