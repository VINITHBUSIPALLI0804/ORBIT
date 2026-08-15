import { formatUsdM } from '@/components/orbit/format';

/**
 * Compact consequence strip, not a wall of cards — one bordered instrument
 * strip subdivided by hairline gaps. Every value is passed in from
 * `SolvedState`; nothing here computes a business number. OCI is
 * deliberately no larger than the others: a secondary, structural metric
 * next to DTFB's live consequence. The at-risk tile names the facilities
 * themselves (from `facilityStates`) rather than only counting them.
 */
export default function ConsequenceMetrics({
  supplyCoveragePct,
  volumeShortfallKbd,
  incrementalCostUsd,
  oci,
  ociLabel = 'OCI',
  atRiskCount,
  totalFacilities,
  atRiskNames,
}: {
  supplyCoveragePct: number;
  volumeShortfallKbd: number;
  incrementalCostUsd: number;
  oci: number;
  ociLabel?: string;
  atRiskCount: number;
  totalFacilities: number;
  atRiskNames: string[];
}) {
  const metrics: Array<{ label: string; value: string; hint?: string }> = [
    { label: 'Supply coverage', value: `${supplyCoveragePct.toFixed(1)}%` },
    { label: 'Volume shortfall', value: `${volumeShortfallKbd.toFixed(1)} kbd` },
    { label: 'Incremental cost', value: formatUsdM(incrementalCostUsd) },
    { label: ociLabel, value: oci.toFixed(1), hint: '/ 100' },
  ];

  return (
    <div
      aria-label="Consequence metrics"
      className="grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3 lg:grid-cols-5"
    >
      {metrics.map((m) => (
        <div key={m.label} className="bg-orbit-panel px-4 py-4 sm:px-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            {m.label}
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-xl font-medium tabular-nums text-orbit-ink sm:text-2xl">{m.value}</span>
            {m.hint && <span className="text-xs text-orbit-ink-faint">{m.hint}</span>}
          </div>
        </div>
      ))}

      <div className="bg-orbit-panel px-4 py-4 sm:px-5">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
          Facilities at risk
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-xl font-medium tabular-nums text-orbit-ink sm:text-2xl">
            {atRiskCount} / {totalFacilities}
          </span>
        </div>
        {atRiskNames.length > 0 && (
          <div className="mt-1.5 text-[10px] leading-snug text-orbit-ink-faint">
            {atRiskNames.join(' · ')}
          </div>
        )}
      </div>
    </div>
  );
}
