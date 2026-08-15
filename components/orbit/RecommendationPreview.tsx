import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

/**
 * Top recommendation preview for the current simulated scenario.
 */
export default function RecommendationPreview({
  recommendation,
}: {
  recommendation: Recommendation | undefined;
}) {
  if (!recommendation) return null;
  const gained = recommendation.daysGained;

  return (
    <div className="border border-orbit-border bg-orbit-panel p-6 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border pb-4">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orbit-amber">
            TOP-RANKED STRATEGY
          </span>
          <h3 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-orbit-ink">
            {recommendation.strategyName}
          </h3>
        </div>
        <span className="border border-orbit-amber/40 bg-orbit-amber/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-amber">
          Confidence: {recommendation.confidenceLabel}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-4">
        <div className="bg-orbit-panel-raised p-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Continuity Extension
          </dt>
          <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-orbit-green">
            {gained > 0 ? `+${gained}` : gained} DAYS
          </dd>
        </div>
        <div className="bg-orbit-panel-raised p-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Projected First Breach
          </dt>
          <dd className="mt-1 font-mono text-2xl font-light tabular-nums text-orbit-ink">
            Day {recommendation.resultingDtfb}
          </dd>
        </div>
        <div className="bg-orbit-panel-raised p-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Incremental Cost
          </dt>
          <dd className="mt-1 font-mono text-2xl font-light tabular-nums text-orbit-ink">
            {formatUsdM(recommendation.incrementalCostUsd)}
          </dd>
        </div>
        <div className="bg-orbit-panel-raised p-4">
          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Reversibility
          </dt>
          <dd className="mt-1 font-mono text-xl uppercase tabular-nums text-orbit-ink">
            {recommendation.reversibility}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-ink-faint mb-3">
          Authorized Action Sequence ({recommendation.actions.length} Steps)
        </p>
        <ol className="space-y-2 border border-orbit-border bg-orbit-bg/50 p-4">
          {recommendation.actions.map((action, i) => (
            <li key={action.id} className="flex items-start gap-3 text-xs sm:text-sm">
              <span className="shrink-0 font-mono text-xs font-semibold text-orbit-amber">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-orbit-ink leading-relaxed">{action.description}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
