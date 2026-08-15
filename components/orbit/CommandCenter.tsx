'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { useDecisionRecord } from '@/lib/decisionVault';
import { formatUsdM, formatPct, formatKbdHuman, formatDaysWhole } from '@/components/orbit/format';

import OrbitShell from '@/components/orbit/OrbitShell';
import LazyOrbitMap, { type MapSelection } from '@/components/map/LazyOrbitMap';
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

/**
 * Command Center — executive cockpit with decision clarity first.
 */
export default function CommandCenter() {
  const solved = useMemo(() => solve(network, baselineScenario), []);
  const record = useDecisionRecord();
  const [selection, setSelection] = useState<MapSelection>(null);

  const dtfb =
    solved.daysToFirstBreach !== null ? Math.round(solved.daysToFirstBreach) : null;
  const rec = solved.recommendations[0];
  const atRiskCount = solved.facilityStates.filter((f) => f.atRisk).length;

  return (
    <OrbitShell
      title="Command Center"
      scenarioContext="Baseline · 90-day Hormuz closure"
      atmosphere={false}
    >
      <div className="-mx-4 -mt-8 space-y-6 sm:-mx-6 sm:-mt-10 lg:-mx-8 sm:space-y-8">
        <div className="px-4 pt-4 sm:px-6 lg:px-8">
          <DecisionClarity
            situation={`The Strait of Hormuz is unavailable for ${solved.scenario.durationDays} days in this baseline scenario.`}
            means="Replacement cargo takes longer to arrive than the disrupted flow, so usable inventory must bridge the wait."
            atRisk={
              dtfb !== null
                ? `First physical threshold is projected on day ${dtfb}${
                    solved.bindingConstraint ? ` (${solved.bindingConstraint})` : ''
                  }. ${atRiskCount} of ${solved.facilityStates.length} facilities are at risk.`
                : 'No facility breach is projected under the current solve.'
            }
            suggests={
              rec
                ? `${rec.strategyName} extends continuity by ${rec.daysGained} days at ${formatUsdM(rec.incrementalCostUsd)} incremental cost. ORBIT recommends; the operator decides.`
                : undefined
            }
          />
        </div>

        {/* Cockpit: ~65% map */}
        <section className="relative grid min-h-[70vh] lg:grid-cols-[minmax(0,1fr)_340px] orbit-ocean-accent">
          <div className="relative min-h-[50vh] lg:min-h-[70vh]">
            <LazyOrbitMap
              network={network}
              solved={solved}
              className="absolute inset-0 h-full w-full"
              camera={{ center: [58, 20], zoom: 3.6, pitch: 15 }}
              onSelect={setSelection}
              selection={selection}
              showParticles
            />
            <MapExplanation variant="disruption" />

            <div className="pointer-events-none absolute left-3 top-3 z-10 right-3 flex flex-wrap gap-2 sm:left-4 sm:top-4 sm:right-auto sm:max-w-xl">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="pointer-events-auto border border-orbit-border bg-orbit-glass px-4 py-3 backdrop-blur-md"
              >
                <div className="flex items-center gap-2">
                  <p className="text-xs text-orbit-ink-faint">Days to first breach</p>
                  <ExplainTip metric="dtfb" />
                </div>
                <p className="font-display text-5xl tabular-nums leading-none text-orbit-ink">
                  {dtfb ?? '—'}
                </p>
                <p className="mt-1 max-w-[240px] text-[11px] leading-snug text-orbit-ink-dim">
                  {solved.bindingConstraint
                    ? `Binding constraint: ${solved.bindingConstraint}`
                    : 'No binding facility threshold in this solve.'}
                </p>
              </motion.div>
              <div className="pointer-events-auto grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  {
                    label: 'Supply coverage',
                    value: formatPct(solved.supplyCoveragePct),
                    tip: 'supplyCoverage' as const,
                  },
                  {
                    label: 'Daily shortfall',
                    value: formatKbdHuman(solved.volumeShortfallKbd),
                    tip: 'volumeShortfall' as const,
                  },
                  {
                    label: 'Response cost',
                    value: formatUsdM(solved.incrementalCostUsd),
                    tip: 'incrementalCost' as const,
                  },
                  {
                    label: 'Transit gap',
                    value: formatDaysWhole(solved.transitGap.transitGapDays),
                    tip: 'transitGap' as const,
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="border border-orbit-border bg-orbit-glass px-3 py-2 backdrop-blur-md"
                  >
                    <div className="flex items-center gap-1">
                      <p className="text-[10px] text-orbit-ink-faint">{m.label}</p>
                      <ExplainTip metric={m.tip} />
                    </div>
                    <p className="mt-0.5 text-sm tabular-nums text-orbit-ink">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="flex flex-col gap-3 border-t border-orbit-border bg-orbit-panel p-3 lg:border-l lg:border-t-0 lg:p-4">
            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium text-orbit-ink">Network condition</p>
                <ExplainTip metric="oci" />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-orbit-ink-dim">
                Operational Continuity Index {solved.oci.toFixed(1)} / 100 · {atRiskCount}/
                {solved.facilityStates.length} facilities at risk
              </p>
              <p className="mt-2 text-xs text-orbit-red">
                Hormuz unavailable · {solved.scenario.durationDays}-day closure
              </p>
            </div>

            <MapInfoPanel
              selection={selection}
              network={network}
              solved={solved}
              onClose={() => setSelection(null)}
              className="flex-1"
            />

            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-xs text-orbit-ink-faint">Active constraint</p>
              <p className="mt-1 text-sm text-orbit-red">{solved.bindingConstraint}</p>
            </div>

            <div className="border border-orbit-border bg-orbit-panel-raised p-3">
              <p className="text-xs text-orbit-ink-faint">Recommended response</p>
              <p className="mt-1 text-sm text-orbit-ink">
                {record?.proposed.strategyName ?? rec?.strategyName ?? '—'}
              </p>
              {rec && (
                <p className="mt-1 text-xs text-orbit-ink-dim">
                  +{rec.daysGained} days continuity · {formatUsdM(rec.incrementalCostUsd)}
                </p>
              )}
            </div>

            <div className="max-h-40 overflow-y-auto">
              <CommandAlerts network={network} solved={solved} />
            </div>
          </aside>
        </section>

        <div className="mx-auto max-w-[1600px] space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-2">
            <BindingFacilityChart solved={solved} />
            <TransitGapPanel transitGap={solved.transitGap} blocked={null} />
          </div>
          <FacilityStatus solved={solved} />
          <CommandResponse record={record} solved={solved} />
          <CommandActions record={record} />
          <footer className="border-t border-orbit-border pt-4 pb-8 text-xs text-orbit-ink-faint">
            Illustrative synthetic dataset — not operational data.
          </footer>
        </div>
      </div>
    </OrbitShell>
  );
}
