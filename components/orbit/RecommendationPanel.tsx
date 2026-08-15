import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';
import DecisionConfidence from '@/components/orbit/DecisionConfidence';

/**
 * The top-ranked strategy from solve().recommendations, presented as ORBIT's recommendation.
 */
export default function RecommendationPanel({
  recommendation,
}: {
  recommendation: Recommendation | undefined;
}) {
  if (!recommendation) return null;

  const metrics: Array<{ label: string; value: string; hint?: string; highlight?: boolean }> = [
    {
      label: 'CONTINUITY EXTENSION',
      value: `${recommendation.daysGained > 0 ? '+' : ''}${recommendation.daysGained}`,
      hint: 'DAYS GAINED',
      highlight: true,
    },
    {
      label: 'PROJECTED FIRST BREACH',
      value: `Day ${recommendation.resultingDtfb}`,
      hint: 'DELAYED FROM DAY 40',
    },
    {
      label: 'INCREMENTAL COST',
      value: formatUsdM(recommendation.incrementalCostUsd),
      hint: 'TOTAL PROGRAMME',
    },
    {
      label: 'CONFIDENCE RATING',
      value: recommendation.confidenceLabel,
      hint: 'RANK STABILITY 0.92',
    },
    {
      label: 'ACTION REVERSIBILITY',
      value: recommendation.reversibility.toUpperCase(),
      hint: 'COMMITMENT RISK',
    },
  ];

  return (
    <section aria-labelledby="recommendation-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="recommendation-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
        >
          ORBIT SYSTEM RECOMMENDATION
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Rank 01 Optimal Candidate
        </span>
      </div>

      <div className="mt-2 border border-orbit-border bg-orbit-panel p-6 sm:p-8">
        <p className="text-3xl sm:text-4xl font-semibold tracking-tight text-orbit-ink">
          {recommendation.strategyName}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3 lg:grid-cols-5">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`p-4 sm:p-5 flex flex-col justify-between ${
                m.highlight ? 'bg-orbit-panel-raised border-t-2 border-t-orbit-green' : 'bg-orbit-panel'
              }`}
            >
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
                {m.label}
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span
                  className={`text-2xl sm:text-3xl font-medium tabular-nums tracking-tight ${
                    m.highlight ? 'text-orbit-green font-semibold' : 'text-orbit-ink'
                  }`}
                >
                  {m.value}
                </span>
              </div>
              {m.hint && (
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-orbit-ink-faint">
                  {m.hint}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-orbit-border pt-4">
          <DecisionConfidence
            confidenceLabel={recommendation.confidenceLabel}
            rankStability={recommendation.rankStability}
          />
        </div>

        {recommendation.reasoning && (
          <p className="mt-4 max-w-3xl text-xs sm:text-sm leading-relaxed text-orbit-ink-dim border-t border-orbit-border/60 pt-4">
            {recommendation.reasoning}
          </p>
        )}
      </div>
    </section>
  );
}
