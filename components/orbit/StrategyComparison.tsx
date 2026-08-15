import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

export default function StrategyComparison({ recommendations }: { recommendations: Recommendation[] }) {
  const top3 = recommendations.slice(0, 3);
  if (top3.length === 0) return null;

  return (
    <div className="overflow-x-auto border border-orbit-border bg-orbit-panel">
      <table className="w-full min-w-[540px] text-left text-xs">
        <thead>
          <tr className="border-b border-orbit-border bg-orbit-panel-raised font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            <th scope="col" className="px-4 py-3 font-normal">Rank · Strategy</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Continuity Gain</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Projected Breach</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Incremental Cost</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Confidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-orbit-border/60">
          {top3.map((r, idx) => (
            <tr key={r.id} className="transition-colors hover:bg-orbit-panel-raised/50">
              <td className="px-4 py-3">
                <span className="font-mono text-xs font-semibold text-orbit-amber mr-2">0{idx + 1}</span>
                <span className="text-orbit-ink font-medium">{r.strategyName}</span>
              </td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-green font-semibold">
                {r.daysGained > 0 ? `+${r.daysGained}d` : `${r.daysGained}d`}
              </td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink">
                Day {r.resultingDtfb}
              </td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-orbit-ink">
                {formatUsdM(r.incrementalCostUsd)}
              </td>
              <td className="px-4 py-3 text-right">
                <span className="font-mono text-[10px] uppercase text-orbit-ink-dim border border-orbit-border px-2 py-0.5 rounded-xs">
                  {r.confidenceLabel}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
