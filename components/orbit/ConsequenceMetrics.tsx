import { formatUsdM } from '@/components/orbit/format';

export default function ConsequenceMetrics({
  supplyCoveragePct,
  volumeShortfallKbd,
  incrementalCostUsd,
  oci,
  ociLabel = 'Operational Continuity Index',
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
  const metrics: Array<{ label: string; value: string; hint?: string; alert?: boolean }> = [
    {
      label: 'Supply coverage',
      value: `${supplyCoveragePct.toFixed(1)}%`,
      hint: 'of baseline required run',
    },
    {
      label: 'Daily shortfall',
      value: `${volumeShortfallKbd.toFixed(1)} kbd`,
      hint: 'unmet refinery demand',
      alert: volumeShortfallKbd > 0,
    },
    {
      label: 'Incremental cost',
      value: formatUsdM(incrementalCostUsd),
      hint: 'freight + replacement difference',
    },
    {
      label: ociLabel,
      value: oci.toFixed(1),
      hint: 'out of 100',
    },
  ];

  return (
    <div
      aria-label="Consequence metrics"
      className="grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border lg:grid-cols-2"
    >
      {metrics.map((m) => (
        <div key={m.label} className="bg-orbit-panel p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-orbit-ink-faint">
              {m.label}
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`text-2xl sm:text-3xl font-medium tabular-nums tracking-tight ${
                  m.alert ? 'text-orbit-red' : 'text-orbit-ink'
                }`}
              >
                {m.value}
              </span>
            </div>
          </div>
          {m.hint && <p className="mt-2 text-[10px] text-orbit-ink-faint">{m.hint}</p>}
        </div>
      ))}

      <div className="col-span-2 bg-orbit-panel p-4 sm:p-5 flex flex-col justify-between border-t border-orbit-border">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[10px] text-orbit-ink-faint">
            Facilities at risk
          </div>
          <span className="text-xs font-semibold tabular-nums text-orbit-red">
            {atRiskCount} of {totalFacilities} facilities compromised
          </span>
        </div>
        {atRiskNames.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {atRiskNames.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1.5 rounded-sm border border-orbit-red/40 bg-orbit-red/10 px-2 py-0.5 text-[10px] text-orbit-red"
              >
                <span className="h-1 w-1 rounded-full bg-orbit-red" aria-hidden="true" />
                {name}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[10px] text-orbit-green">
            All facilities within operating buffer
          </p>
        )}
      </div>
    </div>
  );
}
