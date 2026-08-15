'use client';

import { useMemo, useState } from 'react';
import type { Scenario } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { findReplacementLanes } from '@/lib/calculations';

import OrbitShell from '@/components/orbit/OrbitShell';
import ScenarioSelector from '@/components/orbit/ScenarioSelector';
import BreachMetric from '@/components/orbit/BreachMetric';
import ScenarioInsight, { type ScenarioSweepPoint } from '@/components/orbit/ScenarioInsight';
import ConsequenceMetrics from '@/components/orbit/ConsequenceMetrics';
import TransitGapPanel, { type BlockedLaneView } from '@/components/orbit/TransitGap';
import ConsequenceTimeline, { type TimelineStage } from '@/components/orbit/ConsequenceTimeline';
import RecommendationPreview from '@/components/orbit/RecommendationPreview';
import StrategyComparison from '@/components/orbit/StrategyComparison';
import StressControls, { type StressModifiers } from '@/components/orbit/StressControls';

const modifiersOf = (preset: Scenario): StressModifiers => ({
  freightIndex: preset.freightIndex,
  warRiskPct: preset.warRiskPct,
  altSupplierAvailPct: preset.altSupplierAvailPct,
  demandDeltaPct: preset.demandDeltaPct,
});

export default function ScenarioLab() {
  const [selectedId, setSelectedId] = useState(baselineScenario.id);
  const selectedPreset = network.scenarios.find((s) => s.id === selectedId) ?? baselineScenario;

  const [modifiers, setModifiers] = useState<StressModifiers>(() => modifiersOf(selectedPreset));

  const handleSelectDuration = (id: string) => {
    const preset = network.scenarios.find((s) => s.id === id);
    if (!preset) return;
    setSelectedId(id);
    setModifiers(modifiersOf(preset));
  };

  const isModified =
    modifiers.freightIndex !== selectedPreset.freightIndex ||
    modifiers.warRiskPct !== selectedPreset.warRiskPct ||
    modifiers.altSupplierAvailPct !== selectedPreset.altSupplierAvailPct ||
    modifiers.demandDeltaPct !== selectedPreset.demandDeltaPct;

  // controls -> scenario -> solve() -> solvedState -> render
  const scenario: Scenario = useMemo(
    () => ({ ...selectedPreset, ...modifiers }),
    [selectedPreset, modifiers],
  );

  const solved = useMemo(() => solve(network, scenario), [scenario]);

  // The four authored durations, solved once against their own defaults —
  // used only to locate where the network's physical threshold sits.
  const sweep: ScenarioSweepPoint[] = useMemo(
    () =>
      network.scenarios.map((s) => ({
        scenario: s,
        daysToFirstBreach: solve(network, s).daysToFirstBreach,
      })),
    [],
  );

  // The largest replacement lane the engine actually blocks on slate
  // grounds for this scenario, reusing the solver's own slate matrix.
  const blockedLaneView: BlockedLaneView | null = useMemo(() => {
    const lanes = findReplacementLanes(network, scenario, solved.slateChecks);
    const blocked = lanes.filter((l) => !l.compatible && l.headroomKbd > 0);
    if (blocked.length === 0) return null;
    const worst = blocked.reduce((a, b) => (b.headroomKbd > a.headroomKbd ? b : a));
    const supplier = network.suppliers.find((s) => s.id === worst.supplierId);
    const facility = network.facilities.find((f) => f.id === worst.facilityId);
    if (!supplier || !facility) return null;
    return {
      headroomKbd: worst.headroomKbd,
      supplierGrade: supplier.grade,
      apiGravity: supplier.apiGravity,
      facilityName: facility.name,
      apiMax: facility.slateEnvelope.apiMax,
    };
  }, [scenario, solved.slateChecks]);

  const atRiskFacilities = solved.facilityStates.filter((f) => f.atRisk);
  const bindingFacility = solved.bindingFacilityId
    ? solved.facilityStates.find((f) => f.facilityId === solved.bindingFacilityId)
    : undefined;

  const timelineStages: TimelineStage[] = [
    {
      label: 'Hormuz disruption',
      detail: `${scenario.durationDays}-day corridor closure`,
    },
    {
      label: 'Arrivals delay',
      detail: `Corridor lanes run dry after day ${solved.transitGap.disruptedTransitDays.toFixed(1)}`,
    },
    {
      label: 'Transit gap',
      detail: `${solved.transitGap.transitGapDays.toFixed(1)}-day hole before replacement lands`,
    },
    {
      label: 'Inventory bridge',
      detail: bindingFacility
        ? `${bindingFacility.daysOfCover.toFixed(1)} days of usable cover at ${bindingFacility.name}`
        : 'Usable cover holds through the horizon',
    },
    {
      label: 'First breach',
      detail:
        solved.daysToFirstBreach !== null
          ? `Day ${Math.round(solved.daysToFirstBreach)} — ${solved.bindingConstraint}`
          : 'No breach within horizon',
    },
    {
      label: 'Shortfall',
      detail: `${solved.volumeShortfallKbd.toFixed(1)} kbd unmet vs plan`,
    },
  ];

  return (
    <OrbitShell
      links={[
        { href: '/network', label: 'Network & Exposure' },
        { href: '/command', label: 'Command Center' },
        { href: '/decide', label: 'Decision Engine' },
        { href: '/ledger', label: 'Continuity Ledger' },
      ]}
    >
      <div className="space-y-12 sm:space-y-16">
        <header className="space-y-1.5 border-b border-orbit-border pb-6">
          <h1 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink">
            Scenario Lab
          </h1>
          <p className="text-sm text-orbit-ink-dim">
            Stress-test the energy network before the disruption stress-tests you.
          </p>
        </header>

        {/* SCENARIO -> DAYS TO FIRST BREACH: read as one decision statement,
            not two separate dashboard panels. */}
        <div className="space-y-8 sm:space-y-10">
          <ScenarioSelector
            scenarios={network.scenarios}
            selectedId={selectedId}
            onSelect={handleSelectDuration}
          />
          <BreachMetric
            daysToFirstBreach={solved.daysToFirstBreach}
            bindingConstraint={solved.bindingConstraint}
          />
          <ScenarioInsight sweep={sweep} selectedScenarioId={selectedId} />
        </div>

        {/* CONSEQUENCES */}
        <section aria-label="Network consequences" className="space-y-10 border-t border-orbit-border pt-8">
          <ConsequenceMetrics
            supplyCoveragePct={solved.supplyCoveragePct}
            volumeShortfallKbd={solved.volumeShortfallKbd}
            incrementalCostUsd={solved.incrementalCostUsd}
            oci={solved.oci}
            atRiskCount={atRiskFacilities.length}
            totalFacilities={solved.facilityStates.length}
            atRiskNames={atRiskFacilities.map((f) => f.name)}
          />
          <div>
            <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
              Consequence timeline
            </h3>
            <ConsequenceTimeline stages={timelineStages} />
          </div>
        </section>

        {/* TRANSIT GAP — the signature visualization */}
        <TransitGapPanel transitGap={solved.transitGap} blocked={blockedLaneView} />

        {/* RESPONSE */}
        <div className="space-y-8">
          <RecommendationPreview recommendation={solved.recommendations[0]} />
          <div>
            <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
              Strategy comparison
            </h3>
            <StrategyComparison recommendations={solved.recommendations} />
          </div>
        </div>

        <StressControls
          modifiers={modifiers}
          onChange={(patch) => setModifiers((m) => ({ ...m, ...patch }))}
          isModified={isModified}
          onReset={() => setModifiers(modifiersOf(selectedPreset))}
        />

        <footer className="border-t border-orbit-border pt-6 text-xs text-orbit-ink-faint">
          Illustrative synthetic dataset — not operational data. Deterministic constrained strategy
          scoring; no trained model, no external calls.
        </footer>
      </div>
    </OrbitShell>
  );
}
