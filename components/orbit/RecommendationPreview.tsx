import type { Recommendation } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

/**
 * The solver's top-ranked strategy for the current scenario, with its actual
 * actions. This is a preview only — the full Decision Engine (amend, reject,
 * compare freely) is a later stage. Framed as a section, not a boxed card,
 * consistent with the rest of the page's rule-based composition.
 */
export default function RecommendationPreview({
  recommendation,
}: {
  recommendation: Recommendation | undefined;
}) {
  if (!recommendation) return null;
  const gained = recommendation.daysGained;

  return (
    <section aria-labelledby="response-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="response-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Current best response
      </h2>
      <p className="mt-1.5 text-2xl font-medium tracking-tight text-orbit-ink sm:text-3xl">
        {recommendation.strategyName}
      </p>

      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            Continuity
          </div>
          <div className="mt-0.5 font-mono text-lg text-orbit-green">
            {gained > 0 ? `+${gained}` : gained} days
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            Incremental cost
          </div>
          <div className="mt-0.5 font-mono text-lg text-orbit-ink">
            {formatUsdM(recommendation.incrementalCostUsd)}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            Per day gained
          </div>
          <div className="mt-0.5 font-mono text-lg text-orbit-ink">
            {recommendation.costPerDayGained !== 0 ? formatUsdM(recommendation.costPerDayGained) : '—'}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
            Confidence
          </div>
          <div className="mt-0.5 font-mono text-lg text-orbit-ink">{recommendation.confidenceLabel}</div>
        </div>
      </div>

      <ol className="mt-6 space-y-2.5 border-t border-orbit-border pt-5">
        {recommendation.actions.map((action, i) => (
          <li key={action.id} className="flex gap-3 text-sm">
            <span className="w-5 shrink-0 font-mono text-orbit-amber">{String(i + 1).padStart(2, '0')}</span>
            <span className="text-orbit-ink-dim">{action.description}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
