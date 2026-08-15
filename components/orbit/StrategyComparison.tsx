import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

/**
 * Compact preview of the top 3 ranked strategies. The full Decision Engine
 * comparison view is a later stage — this is a glance, not the whole table.
 */
export default function StrategyComparison({ recommendations }: { recommendations: Recommendation[] }) {
  const top3 = recommendations.slice(0, 3);
  if (top3.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-y border-orbit-border text-left text-sm">
        <thead>
          <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            <th scope="col" className="px-4 py-2.5 font-normal">
              Strategy
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-normal">
              Days gained
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-normal">
              Incremental cost
            </th>
            <th scope="col" className="px-4 py-2.5 font-normal">
              Confidence
            </th>
          </tr>
        </thead>
        <tbody>
          {top3.map((r) => (
            <tr key={r.id} className="border-b border-orbit-border last:border-b-0">
              <td className="px-4 py-2.5 text-orbit-ink">{r.strategyName}</td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                {r.daysGained > 0 ? `+${r.daysGained}d` : `${r.daysGained}d`}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                {formatUsdM(r.incrementalCostUsd)}
              </td>
              <td className="px-4 py-2.5 font-mono text-orbit-ink-dim">{r.confidenceLabel}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
