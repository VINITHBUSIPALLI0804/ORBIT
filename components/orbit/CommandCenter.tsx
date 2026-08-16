'use client';

import { useMemo, useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { motion } from 'framer-motion';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { useDecisionRecord } from '@/lib/decisionVault';
import { formatUsdM, formatPct, formatKbdHuman, formatDaysWhole } from '@/components/orbit/format';


import OrbitShell from '@/components/orbit/OrbitShell';
import LazyOrbitMap, { type MapSelection, type OrbitMapRef } from '@/components/map/OrbitMap';
import MapInfoPanel from '@/components/map/MapInfoPanel';
import MapExplanation from '@/components/map/MapExplanation';
import FacilityStatus from '@/components/orbit/FacilityStatus';
import CommandResponse from '@/components/orbit/CommandResponse';
import CommandAlerts from '@/components/orbit/CommandAlerts';
import CommandActions from '@/components/orbit/CommandActions';
import { BindingFacilityChart } from '@/components/charts/LazyCharts';
import TransitGapPanel from '@/components/orbit/TransitGap';
import DecisionClarity from '@/components/explain/DecisionClarity';
import ExplainTip from '@/components/explain/ExplainTip';

import MetricCard from '@/components/orbit/ui/MetricCard';
import MapLegend from '@/components/orbit/ui/MapLegend';
import StatusLegend from '@/components/orbit/ui/StatusLegend';
import SectionIntro from '@/components/orbit/ui/SectionIntro';
import DataTooltip from '@/components/orbit/ui/DataTooltip';

/**
 * Command Center — Executive Operations Cockpit
 * 
 * Information hierarchy:
 * 1. WHAT HAPPENED — Situation statement
 * 2. WHERE IT HAPPENED — Dominant map view
 * 3. WHAT IS AT RISK — Key metrics + facility status
 * 4. WHEN IT BECOMES A PROBLEM — DTFB + Transit Gap
 * 5. WHY IT HAPPENS — Binding constraint + corridor analysis
 * 6. WHAT ORBIT RECOMMENDS — Strategy with confidence
 * 7. WHAT THE HUMAN CAN DECIDE — Clear action buttons
 */
export default function CommandCenter() {
  const solved = useMemo(() => solve(network, baselineScenario), []);
  const record = useDecisionRecord();
  const [selection, setSelection] = useState<MapSelection>(null);
  const [mapLayers, setMapLayers] = useState({
    routes: { active: true, disrupted: true, replacement: true, blocked: true },
    points: { suppliers: true, ports: true, facilities: true, storage: true, hormuz: true },
  });
  const [infoBarVisible, setInfoBarVisible] = useState(true);
  const mapRef = useRef<OrbitMapRef>(null);

  const dtfb = solved.daysToFirstBreach !== null ? Math.round(solved.daysToFirstBreach) : null;
  const rec = solved.recommendations[0];
  const atRiskCount = solved.facilityStates.filter((f) => f.atRisk).length;
  const totalFacilities = solved.facilityStates.length;
  const breachedCount = solved.facilityStates.filter((f) => f.breachDay !== null).length;
  const curtailingCount = solved.facilityStates.filter((f) => f.curtailmentDay !== null && f.breachDay === null).length;

  const handleLayerToggle = (layer: string, visible: boolean) => {
    const [category, key] = layer.split('-');
    setMapLayers((prev) => ({
      ...prev,
      [category]: { ...prev[category as keyof typeof prev], [key]: visible },
    }));
  };

  return (
    <OrbitShell
      title="Command Center"
      scenarioContext="Baseline · 90-day Hormuz closure"
      atmosphere={false}
    >
      <div className="mx-auto max-w-[1600px] space-y-8 px-4 sm:px-6 lg:px-8">
        {/* ─── 1. SITUATION BRIEF ─── */}
        <motion.section
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-orbit-border bg-orbit-panel orbit-ocean-accent"
        >
          <DecisionClarity
            situation={`The Strait of Hormuz is closed for ${solved.scenario.durationDays} days. Disrupted cargo flow is ${solved.volumeShortfallKbd.toFixed(1)} kbd below requirement.`}
            means="Replacement cargoes take longer sea routes. Working tank stock is the only physical buffer that can bridge the arrival differential until new cargoes land."
            atRisk={
              dtfb !== null
                ? `First physical threshold breach projected on day ${dtfb}${solved.bindingConstraint ? ` — driven by ${solved.bindingConstraint}` : ''}. ${atRiskCount} of ${totalFacilities} refineries at risk (${breachedCount} breached, ${curtailingCount} curtailing).`
                : 'No facility breach projected under current solve.'
            }
            suggests={
              rec
                ? `${rec.strategyName} extends physical continuity by ${rec.daysGained} days at ${formatUsdM(rec.incrementalCostUsd)} incremental cost. Confidence: ${rec.confidenceLabel}. ORBIT recommends; the operator decides.`
                : undefined
            }
          />
        </motion.section>

        {/* ─── 2. DOMINANT MAP VIEW WITH KEY METRICS ─── */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative grid lg:grid-cols-[minmax(0,1fr)_360px] gap-4 min-h-[75vh] orbit-ocean-accent"
        >
          {/* Main Map */}
          <div className="relative min-h-[65vh] lg:min-h-[75vh]">
            <LazyOrbitMap
              network={network}
              solved={solved}
              className="absolute inset-0 h-full w-full"
              camera={{ center: [56, 22], zoom: 3.5, pitch: 18 }}
              onSelect={setSelection}
              selection={selection}
              showParticles
              onToggleInfoBar={() => setInfoBarVisible(v => !v)}
              infoBarVisible={infoBarVisible}
            />
            <MapExplanation variant="disruption" />

            {/* Map Overlay: Key Metrics Card */}
            <div className="pointer-events-none absolute left-4 top-4 z-10 right-4 sm:right-auto sm:max-w-xl flex flex-col gap-3">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="pointer-events-auto border border-orbit-border bg-orbit-glass backdrop-blur-md p-4 sm:p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-baseline gap-3">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-orbit-ink-faint">
                        Days Until First Breach
                      </p>
                      <p className="font-display text-5xl sm:text-6xl tabular-nums leading-none text-orbit-ink">
                        {dtfb ?? '—'}
                      </p>
                    </div>
                    <DataTooltip
                      position="right"
                      content="Projected days before the first refinery crosses its minimum operating threshold. Based on inventory drawdown from cargo arrivals, consumption, and working stock."
                    >
                      <ExplainTip metric="dtfb" />
                    </DataTooltip>
                  </div>
                  <div className="flex items-center gap-2 ml-auto sm:ml-0">
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-orbit-amber/40 bg-orbit-amber/10 px-2.5 py-1 text-[10px] font-semibold text-orbit-amber">
                      <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" aria-hidden="true" />
                      DTFB
                    </span>
                  </div>
                </div>
                {solved.bindingConstraint && (
                  <p className="mt-3 max-w-[320px] text-[11px] leading-snug text-orbit-red">
                    Binding constraint: <span className="font-medium">{solved.bindingConstraint}</span>
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="pointer-events-auto grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                <MetricCard
                  label="Supply Coverage"
                  value={formatPct(solved.supplyCoveragePct)}
                  metric="supplyCoverage"
                  explanation="Share of planned crude demand still fulfilled"
                  severity={solved.supplyCoveragePct < 70 ? 'critical' : solved.supplyCoveragePct < 90 ? 'warning' : 'normal'}
                />
                <MetricCard
                  label="Daily Shortfall"
                  value={formatKbdHuman(solved.volumeShortfallKbd)}
                  metric="volumeShortfall"
                  explanation="Missing crude volume per day after disruption"
                  severity="critical"
                />
                <MetricCard
                  label="Response Cost"
                  value={formatUsdM(solved.incrementalCostUsd)}
                  metric="incrementalCost"
                  explanation="Extra cost of recommended mitigation"
                  severity="normal"
                />
                <MetricCard
                  label="Transit Gap"
                  value={formatDaysWhole(solved.transitGap.transitGapDays)}
                  metric="transitGap"
                  explanation="Days between disrupted and replacement cargo arrivals"
                  severity="warning"
                />
              </motion.div>

              {/* OCI + Status Row */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="pointer-events-auto grid grid-cols-2 gap-2"
              >
                <div className="border border-orbit-border bg-orbit-glass backdrop-blur-md p-3">
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-orbit-ink-faint">
                      Operational Continuity Index
                    </p>
                    <DataTooltip
                      position="right"
                      content="Composite 0–100 resilience score from supply diversity, route options, and inventory cover. Higher is more resilient — compare before/after a response, not as absolute grade."
                    >
                      <ExplainTip metric="oci" />
                    </DataTooltip>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-orbit-ink-dim">
                    {solved.oci.toFixed(1)} / 100 · {atRiskCount}/{totalFacilities} facilities at risk
                  </p>
                  <p className="mt-1.5 text-[10px] text-orbit-red">
                    Hormuz unavailable · {solved.scenario.durationDays}-day closure
                  </p>
                </div>

                <div className="border border-orbit-border bg-orbit-glass backdrop-blur-md p-3">
                  <p className="text-[10px] text-orbit-ink-faint">Active Constraint</p>
                  <p className="mt-0.5 text-sm font-medium text-orbit-red">{solved.bindingConstraint}</p>
                  <p className="mt-1.5 text-[10px] text-orbit-ink-dim">
                    {solved.facilityStates.find(f => f.facilityId === solved.bindingConstraint.split(' ')[0])?.name ?? 'See facility table'}
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Map Legend Toggle */}
            <div className="pointer-events-none absolute left-4 bottom-4 z-10">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="pointer-events-auto border border-orbit-border bg-orbit-glass backdrop-blur-md p-3"
              >
                <MapLegend
                  activeLayers={mapLayers}
                  onToggleLayer={handleLayerToggle}
                />
              </motion.div>
            </div>

            {/* Hormuz Focus Button */}
            <button
              type="button"
              onClick={() => mapRef.current?.flyToHormuz?.()}
              className="absolute bottom-4 right-4 z-10 border border-orbit-border bg-orbit-glass backdrop-blur-md px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-dim hover:text-orbit-amber transition-colors"
              title="Focus Strait of Hormuz"
            >
              Focus Hormuz
            </button>
          </div>

          {/* ─── SIDE PANEL: MAP INSPECTOR + STATUS ─── */}
          <aside className="flex flex-col gap-3 border-t border-orbit-border bg-orbit-panel p-3 lg:border-l lg:border-t-0 lg:p-4 overflow-y-auto">
            {/* Map Selection Panel */}
            <MapInfoPanel
              selection={selection}
              network={network}
              solved={solved}
              onClose={() => setSelection(null)}
              className="flex-1 min-h-0"
            />

            {/* Quick Status Legends */}
            <div className="grid gap-3">
              <StatusLegend type="facility" title="Facility Status" />
              <StatusLegend type="alert" title="Alert Severity" />
              <StatusLegend type="decision" title="Decision Lifecycle" />
            </div>

            {/* Recommended Response Quick View */}
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-orbit-ink-faint">
                  Current Response
                </p>
                <span className="text-[10px] text-orbit-ink-faint">
                  {record?.status === 'approved' ? 'Approved' : record?.status === 'rejected' ? 'Rejected' : 'Pending'}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-orbit-ink">
                {record?.proposed.strategyName ?? rec?.strategyName ?? '—'}
              </p>
              {rec && (
                <p className="mt-1 text-[10px] text-orbit-ink-dim">
                  +{rec.daysGained} days continuity · {formatUsdM(rec.incrementalCostUsd)}
                </p>
              )}
            </div>

            {/* Active Alerts */}
            <div className="max-h-48 overflow-y-auto">
              <CommandAlerts network={network} solved={solved} />
            </div>
          </aside>
        </motion.section>

        {/* ─── 3. DETAILED ANALYSIS SECTIONS ─── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Transit Gap */}
          <SectionIntro
            title="Transit Gap"
            subtitle="Physical arrival differential"
            description="Replacement cargoes take longer sea routes. Working tank stock is the only buffer that can span the arrival differential until new cargoes land."
            metric={{ label: 'Gap', value: `${solved.transitGap.transitGapDays.toFixed(1)} days` }}
          />
          <TransitGapPanel transitGap={solved.transitGap} blocked={null} />

          {/* Facility Status Table */}
          <SectionIntro
            title="Facility Operational Status"
            subtitle={`${totalFacilities} Refineries Monitored`}
            description="STABLE = meets full plan · CURTAILING = below plan, above minimum · BREACHED = throughput falls below minimum operating threshold."
            metric={{ label: 'At Risk', value: `${atRiskCount} / ${totalFacilities}` }}
          />
          <FacilityStatus solved={solved} />

          {/* Binding Facility Chart */}
          <SectionIntro
            title="Binding Facility — Inventory Trajectory"
            subtitle="Days of cover vs. minimum threshold"
            description="Projected inventory drawdown for the facility driving the first breach. Green zone = above plan. Amber = curtailing. Red = breached."
          />
          <BindingFacilityChart solved={solved} />

          {/* Current Response */}
          <CommandResponse record={record} solved={solved} />

          {/* Actions */}
          <CommandActions record={record} />

          {/* Footer */}
          <footer className="border-t border-orbit-border pt-4 pb-8 text-xs text-orbit-ink-faint text-center">
            Illustrative synthetic dataset — not operational data.
          </footer>
        </motion.div>
      </div>
    </OrbitShell>
  );
}