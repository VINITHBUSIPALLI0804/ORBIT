'use client';

import { useMemo, useState, useRef } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import type { Scenario } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { findReplacementLanes } from '@/lib/calculations';
import { formatUsdM } from '@/components/orbit/format';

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
import LazyOrbitMap, { type OrbitMapRef } from '@/components/map/OrbitMap';
import MapControls from '@/components/map/MapControls';
import {
  BindingFacilityChart,
  ScenarioCompareEChart,
  StrategyFrontierEChart,
} from '@/components/charts/LazyCharts';

const modifiersOf = (preset: Scenario): StressModifiers => ({
  freightIndex: preset.freightIndex,
  warRiskPct: preset.warRiskPct,
  altSupplierAvailPct: preset.altSupplierAvailPct,
  demandDeltaPct: preset.demandDeltaPct,
});

export default function ScenarioLab() {
  const [selectedId, setSelectedId] = useState(baselineScenario.id);
  const selectedPreset = network.scenarios.find((s) => s.id === selectedId) ?? baselineScenario;
  const [infoBarVisible, setInfoBarVisible] = useState(true);
  const mapRef = useRef<OrbitMapRef>(null);
  const [mapBusy, setMapBusy] = useState(false);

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

  const scenarioAnalytics = useMemo(() => {
    return network.scenarios.map((s) => {
      const result = solve(network, s);
      return {
        id: s.id,
        label: `${s.durationDays}d`,
        dtfb: result.daysToFirstBreach,
        coverage: result.supplyCoveragePct,
        cost: result.incrementalCostUsd,
      };
    });
  }, []);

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
      atmosphere={false}
    >
      <div className="-mx-4 -mt-8 space-y-8 sm:-mx-6 sm:-mt-10 lg:-mx-8">
        <header className="border-b border-orbit-border px-4 py-5 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl text-orbit-ink sm:text-4xl">Stress-test scenarios</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-orbit-ink-dim">
            What happens if the Strait of Hormuz is unavailable? Adjust disruption duration and market conditions to see how the network responds.
          </p>
        </header>

        {/* Live map — stable instance; scenario changes update overlays/camera only */}
        <section className="relative min-h-[48vh] border-b border-orbit-border lg:min-h-[56vh] orbit-ocean-accent">
          <div className="absolute inset-0">
            <LazyOrbitMap
              network={network}
              solved={solved}
              className="absolute inset-0 h-full w-full"
              camera={{ center: [55, 18], zoom: 3.2, pitch: 12 }}
              cameraKey={scenario.durationDays}
              showParticles
              onToggleInfoBar={() => setInfoBarVisible(v => !v)}
              infoBarVisible={infoBarVisible}
                ref={mapRef}
                controlsDisabled={mapBusy}
            />
              <MapControls
                onFocusHormuz={() => {
                  if (mapBusy) return;
                  setMapBusy(true);
                  mapRef.current?.flyToHormuz?.();
                  setTimeout(() => setMapBusy(false), 1100);
                }}
                onToggleInfoBar={() => {
                  if (mapBusy) return;
                  setMapBusy(true);
                  setInfoBarVisible((v) => !v);
                  setTimeout(() => setMapBusy(false), 400);
                }}
                onRefresh={() => {
                  if (mapBusy) return;
                  setMapBusy(true);
                  mapRef.current?.refreshMap?.();
                  setTimeout(() => setMapBusy(false), 700);
                }}
                disabled={mapBusy}
              />
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-orbit-bg via-orbit-bg/70 to-transparent p-4 sm:p-6">
            <div className="pointer-events-auto mx-auto max-w-[1600px]">
              <ScenarioSelector
                scenarios={network.scenarios}
                selectedId={selectedId}
                onSelect={handleSelectDuration}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="orbit-badge orbit-badge-amber">
                  First breach: {solved.daysToFirstBreach !== null
                    ? `${Math.round(solved.daysToFirstBreach)} days`
                    : '—'}
                </span>
                <span className="orbit-badge orbit-badge-red">
                  Transit gap: {solved.transitGap.transitGapDays.toFixed(1)} days
                </span>
                <span className="orbit-badge orbit-badge-green">
                  Supply coverage: {solved.supplyCoveragePct.toFixed(1)}%
                </span>
                <span className="orbit-badge">
                  Response cost: {formatUsdM(solved.incrementalCostUsd)}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1600px] space-y-10 px-4 pb-12 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`metrics-${scenario.id}-${scenario.durationDays}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              <div className="border border-orbit-border bg-orbit-panel p-6 sm:p-8">
                <BreachMetric
                  daysToFirstBreach={solved.daysToFirstBreach}
                  bindingConstraint={solved.bindingConstraint}
                />
                <ScenarioInsight sweep={sweep} selectedScenarioId={selectedId} />
              </div>

              <ConsequenceMetrics
                supplyCoveragePct={solved.supplyCoveragePct}
                volumeShortfallKbd={solved.volumeShortfallKbd}
                incrementalCostUsd={solved.incrementalCostUsd}
                oci={solved.oci}
                ociLabel="Operational Continuity Index"
                atRiskCount={atRiskFacilities.length}
                totalFacilities={solved.facilityStates.length}
                atRiskNames={atRiskFacilities.map((f) => f.name)}
              />

              <ConsequenceTimeline stages={timelineStages} />

              <TransitGapPanel transitGap={solved.transitGap} blocked={blockedLaneView} />

              <div className="grid gap-4 lg:grid-cols-2">
                <BindingFacilityChart solved={solved} />
                <ScenarioCompareEChart rows={scenarioAnalytics} activeId={selectedId} />
              </div>

              <StrategyFrontierEChart strategies={solved.recommendations} />

              <RecommendationPreview recommendation={solved.recommendations[0]} />
              <StrategyComparison recommendations={solved.recommendations} />

              <StressControls
                modifiers={modifiers}
                onChange={(patch) => setModifiers((m) => ({ ...m, ...patch }))}
                isModified={isModified}
                onReset={() => setModifiers(modifiersOf(selectedPreset))}
              />
            </motion.div>
          </AnimatePresence>

          <section className="flex flex-col gap-4 border border-orbit-border bg-orbit-panel p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-orbit-amber">
                Next step
              </p>
              <h2 className="mt-1 text-lg text-orbit-ink">Review and authorize in Decision Engine</h2>
            </div>
            <Link
              href="/decide"
              className="border border-orbit-amber bg-orbit-amber px-6 py-3 text-xs font-semibold text-[var(--orbit-bg)]"
            >
              Decision Engine
            </Link>
          </section>

          <footer className="text-xs text-orbit-ink-faint">
            Illustrative synthetic dataset — not operational data.
          </footer>
        </div>
      </div>
    </OrbitShell>
  );
}
