import type { ConfidenceLabel } from '@/types/orbit';

export default function DecisionConfidence({
  confidenceLabel,
  rankStability,
}: {
  confidenceLabel: ConfidenceLabel | null;
  rankStability?: number;
}) {
  if (!confidenceLabel) {
    return (
      <div role="note" className="mt-4 border-l-2 border-orbit-amber bg-orbit-panel px-4 py-3 sm:px-5">
        <p className="text-[11px] font-medium text-orbit-amber">
          Amended — not ranked
        </p>
        <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-orbit-ink-dim">
          Confidence is not assigned to custom action sets. ORBIT&apos;s confidence
          score applies to authored strategies tested across perturbed scenarios.
        </p>
      </div>
    );
  }

  return (
    <p className="mt-3 text-xs leading-relaxed text-orbit-ink-faint">
      Confidence: {confidenceLabel}. Rank stability{' '}
      {rankStability !== undefined ? `${(rankStability * 100).toFixed(0)}%` : '—'} across 12
      parameter perturbations.
    </p>
  );
}
