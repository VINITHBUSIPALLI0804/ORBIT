import type { Action } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

export interface ComparisonValues {
  dtfb: number | null;
  coveragePct: number;
  shortfallKbd: number;
  costUsd: number;
  daysGained: number;
}

const dtfbLabel = (d: number | null) =>
  d === null ? 'No breach in horizon' : `Day ${Math.round(d)}`;

const signedDays = (d: number) => (d > 0 ? `+${d} days` : `${d} days`);

export default function DecisionComparison({
  original,
  amended,
  removed,
}: {
  original: ComparisonValues;
  amended: ComparisonValues;
  removed: Action[];
}) {
  const daysDelta = amended.daysGained - original.daysGained;
  const costDeltaUsd = amended.costUsd - original.costUsd;
  const preserved = removed[0]?.description;

  const rows: Array<{ label: string; original: string; amended: string; highlight?: boolean }> = [
    {
      label: 'PROJECTED FIRST BREACH',
      original: dtfbLabel(original.dtfb),
      amended: dtfbLabel(amended.dtfb),
      highlight: true,
    },
    {
      label: 'CONTINUITY EXTENSION',
      original: signedDays(original.daysGained),
      amended: signedDays(amended.daysGained),
      highlight: true,
    },
    {
      label: 'SUPPLY COVERAGE',
      original: `${original.coveragePct.toFixed(1)}%`,
      amended: `${amended.coveragePct.toFixed(1)}%`,
    },
    {
      label: 'VOLUME SHORTFALL',
      original: `${original.shortfallKbd.toFixed(1)} kbd`,
      amended: `${amended.shortfallKbd.toFixed(1)} kbd`,
    },
    {
      label: 'INCREMENTAL COST',
      original: formatUsdM(original.costUsd),
      amended: formatUsdM(amended.costUsd),
    },
  ];

  const tradeOff: string[] = [];
  if (preserved) tradeOff.push(`Removed: "${preserved}"`);
  if (daysDelta < 0) {
    const lost = Math.abs(daysDelta);
    tradeOff.push(`Forfeits ${lost} ${lost === 1 ? 'day' : 'days'} of physical continuity`);
  } else if (daysDelta === 0) {
    tradeOff.push('Continuity holds unchanged');
  } else {
    tradeOff.push(`Gains ${daysDelta} additional days of continuity`);
  }
  if (costDeltaUsd < 0) tradeOff.push(`Reduces programme spend by ${formatUsdM(Math.abs(costDeltaUsd))}`);

  return (
    <section aria-labelledby="comparison-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border pb-3">
        <h2
          id="comparison-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
        >
          RE-SOLVED CONSEQUENCE OF AMENDMENT
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Deterministic Re-Evaluation
        </span>
      </div>

      <div className="mt-4 overflow-x-auto border border-orbit-border bg-orbit-panel">
        <table className="w-full min-w-[480px] text-xs">
          <thead>
            <tr className="border-b border-orbit-border bg-orbit-panel-raised font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              <th scope="col" className="px-4 py-3 text-left font-normal">Metric</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Original System Plan</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold text-orbit-amber">Amended Custom Plan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border/60">
            {rows.map((r) => (
              <tr key={r.label} className="transition-colors hover:bg-orbit-panel-raised/50">
                <td className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-dim">
                  {r.label}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink">
                  {r.original}
                </td>
                <td className={`px-4 py-3 text-right font-mono tabular-nums font-semibold ${r.highlight ? 'text-orbit-amber' : 'text-orbit-ink'}`}>
                  {r.amended}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tradeOff.length > 0 && (
        <div role="note" className="mt-4 border-l-3 border-orbit-amber bg-orbit-panel-raised p-4 sm:p-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
            EXECUTIVE TRADE-OFF EVALUATION
          </p>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-orbit-ink">
            {tradeOff.join(' · ')}
          </p>
        </div>
      )}
    </section>
  );
}
