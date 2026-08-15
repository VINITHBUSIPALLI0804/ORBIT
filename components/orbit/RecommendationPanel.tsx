import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';
import DecisionConfidence from '@/components/orbit/DecisionConfidence';

/**
 * The top-ranked strategy from solve().recommendations, presented as ORBIT's
 * recommendation. Every figure is a Recommendation field — nothing here
 * computes or invents a value.
 */
export default function RecommendationPanel({
  recommendation,
}: {
  recommendation: Recommendation | undefined;
}) {
  if (!recommendation) return null;

  const metrics: Array<{ label: string; value: string; hint?: string }> = [
    {
      label: 'Continuity',
      value: `${recommendation.daysGained > 0 ? '+' : ''}${recommendation.daysGained}`,
      hint: 'days',
    },
    {
      label: 'First breach',
      value: `day ${recommendation.resultingDtfb}`,
    },
    {
      label: 'Incremental cost',
      value: formatUsdM(recommendation.incrementalCostUsd),
    },
    {
      label: 'Confidence',
      value: recommendation.confidenceLabel,
    },
    {
      label: 'Reversibility',
      value: recommendation.reversibility,
    },
  ];

  return (
    <section aria-labelledby="recommendation-heading">
      <h2
        id="recommendation-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        ORBIT recommends
      </h2>
      <p className="mt-1.5 text-3xl font-medium tracking-tight text-orbit-ink sm:text-4xl">
        {recommendation.strategyName}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((m) => (
          <div key={m.label} className="bg-orbit-panel px-4 py-4 sm:px-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
              {m.label}
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-xl font-medium tabular-nums text-orbit-ink sm:text-2xl">
                {m.value}
              </span>
              {m.hint && <span className="text-xs text-orbit-ink-faint">{m.hint}</span>}
            </div>
          </div>
        ))}
      </div>

      <DecisionConfidence
        confidenceLabel={recommendation.confidenceLabel}
        rankStability={recommendation.rankStability}
      />

      {recommendation.reasoning && (
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
          {recommendation.reasoning}
        </p>
      )}
    </section>
  );
}
