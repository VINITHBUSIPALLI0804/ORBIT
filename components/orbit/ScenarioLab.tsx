'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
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

  const scenario: Scenario = useMemo(
    () => ({ ...selectedPreset, ...modifiers }),
    [selectedPreset, modifiers],
  );

  const solved = useMemo(() => solve(network, scenario), [scenario]);

  const sweep: ScenarioSweepPoint[] = useMemo(
    () =>
      network.scenarios.map((s) => ({
        scenario: s,
        daysToFirstBreach: solve(network, s).daysToFirstBreach,
      })),
    [],
  );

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
      label: 'Hormuz Disruption',
      detail: `${scenario.durationDays}-day corridor closure initiated`,
    },
    {
      label: 'Arrivals Delay',
      detail: `Corridor lanes run dry after Day ${solved.transitGap.disruptedTransitDays.toFixed(1)}`,
    },
    {
      label: 'Transit Gap',
      detail: `${solved.transitGap.transitGapDays.toFixed(1)}-day hole before replacement voyages land`,
    },
    {
      label: 'Inventory Bridge',
      detail: bindingFacility
        ? `${bindingFacility.daysOfCover.toFixed(1)} days usable cover at ${bindingFacility.name}`
        : 'Usable cover holds through horizon',
    },
    {
      label: 'First Breach',
      detail:
        solved.daysToFirstBreach !== null
          ? `Day ${Math.round(solved.daysToFirstBreach)} — ${solved.bindingConstraint}`
          : 'No breach within horizon',
    },
    {
      label: 'Volume Shortfall',
      detail: `${solved.volumeShortfallKbd.toFixed(1)} kbd unmet refinery requirement`,
    },
  ];

  return (
    <OrbitShell
      title="Scenario Lab"
      scenarioContext={`Disruption: ${scenario.durationDays} Days`}
    >
      <div className="space-y-12 sm:space-y-16">
        {/* MASTHEAD HEADER */}
        <header className="border-b border-orbit-border pb-6">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" aria-hidden="true" />
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint">
              STRESS TESTING & SIMULATION · STAGE 03
            </p>
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-orbit-ink">
            What happens?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-3xl">
            Stress-test the energy network across 30, 60, 90, and 180-day disruption envelopes.
            Evaluate how transit delays, freight multipliers, and metallurgical constraints compound into physical failure.
          </p>
        </header>

        {/* 1. SCENARIO SELECTOR + PRIMARY BREACH RESULT */}
        <div className="space-y-8 border border-orbit-border bg-orbit-panel p-6 sm:p-8">
          <ScenarioSelector
            scenarios={network.scenarios}
            selectedId={selectedId}
            onSelect={handleSelectDuration}
          />
          <div className="border-t border-orbit-border pt-6">
            <BreachMetric
              daysToFirstBreach={solved.daysToFirstBreach}
              bindingConstraint={solved.bindingConstraint}
            />
          </div>
          <ScenarioInsight sweep={sweep} selectedScenarioId={selectedId} />
        </div>

        {/* 2. CONSEQUENCE INSTRUMENT STRIP & TIMELINE */}
        <section aria-label="Network consequences" className="space-y-8 border-t border-orbit-border pt-10">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint">
              SIMULATED CONSEQUENCE PROFILE
            </h2>
            <div className="mt-4">
              <ConsequenceMetrics
                supplyCoveragePct={solved.supplyCoveragePct}
                volumeShortfallKbd={solved.volumeShortfallKbd}
                incrementalCostUsd={solved.incrementalCostUsd}
                oci={solved.oci}
                ociLabel="OCI CONTINUITY SCORE"
                atRiskCount={atRiskFacilities.length}
                totalFacilities={solved.facilityStates.length}
                atRiskNames={atRiskFacilities.map((f) => f.name)}
              />
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-orbit-ink-faint mb-4">
              PHYSICAL CASCADE TIMELINE
            </h3>
            <ConsequenceTimeline stages={timelineStages} />
          </div>
        </section>

        {/* 3. SIGNATURE TRANSIT GAP VISUALIZATION */}
        <TransitGapPanel transitGap={solved.transitGap} blocked={blockedLaneView} />

        {/* 4. STRATEGY RESPONSE PREVIEW & COMPARISON */}
        <section aria-labelledby="strategy-response-heading" className="space-y-8 border-t border-orbit-border pt-10">
          <div>
            <h2
              id="strategy-response-heading"
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
            >
              RANKED RESPONSE CANDIDATES
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-orbit-ink-dim max-w-2xl">
              Deterministic strategy candidates evaluated for this specific disruption duration.
            </p>
          </div>

          <RecommendationPreview recommendation={solved.recommendations[0]} />

          <div>
            <h3 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-ink-faint">
              STRATEGY RANKING REGISTER
            </h3>
            <StrategyComparison recommendations={solved.recommendations} />
          </div>
        </section>

        {/* 5. SECONDARY STRESS VARIABLES */}
        <StressControls
          modifiers={modifiers}
          onChange={(patch) => setModifiers((m) => ({ ...m, ...patch }))}
          isModified={isModified}
          onReset={() => setModifiers(modifiersOf(selectedPreset))}
        />

        {/* 6. NEXT-STEP TRANSITION */}
        <section aria-label="Progress to decision engine" className="border-t border-orbit-border pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border border-orbit-border bg-orbit-panel p-6 sm:p-7">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orbit-amber">
                NEXT OPERATIONAL STEP
              </p>
              <h2 className="text-lg font-medium text-orbit-ink mt-1">
                Amend and authorize this response in the Decision Engine
              </h2>
              <p className="text-xs sm:text-sm text-orbit-ink-dim mt-1 max-w-xl">
                Inspect every authorized action, remove individual steps to see the re-solved trade-off,
                and record an approved decision.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/decide"
                className="border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 transition-colors"
              >
                Enter Decision Engine (Stage 04) →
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
