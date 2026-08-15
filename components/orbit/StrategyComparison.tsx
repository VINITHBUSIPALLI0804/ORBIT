import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

export default function StrategyComparison({ recommendations }: { recommendations: Recommendation[] }) {
  const top3 = recommendations.slice(0, 3);
  if (top3.length === 0) return null;

  return (
    <div className="overflow-x-auto border border-orbit-border bg-orbit-panel">
      <table className="w-full min-w-[540px] text-left text-xs">
        <thead>
          <tr className="border-b border-orbit-border bg-orbit-panel-raised text-[9px] text-orbit-ink-faint">
            <th scope="col" className="px-4 py-3 font-normal">Strategy</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Continuity gain</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Projected breach</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Incremental cost</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Confidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-orbit-border/60">
          {top3.map((r, idx) => (
            <tr key={r.id} className="transition-colors hover:bg-orbit-panel-raised/50">
              <td className="px-4 py-3">
                <span className="text-xs font-semibold text-orbit-amber mr-2">{idx + 1}.</span>
                <span className="text-orbit-ink font-medium">{r.strategyName}</span>
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-orbit-green font-semibold">
                {r.daysGained > 0 ? `+${r.daysGained}d` : `${r.daysGained}d`}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-orbit-ink">
                Day {r.resultingDtfb}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-orbit-ink">
                {formatUsdM(r.incrementalCostUsd)}
              </td>
              <td className="px-4 py-3 text-right">
                <span className="text-[10px] text-orbit-ink-dim border border-orbit-border px-2 py-0.5 rounded-xs">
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
