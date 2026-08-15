import type { ConfidenceLabel } from '@/types/orbit';

/**
 * Confidence honesty, deliberately explicit.
 *
 * An authored strategy earns its label by rank stability across perturbed
 * worlds. A human-amended action set has no template to re-rank — the
 * foundation returns `confidenceLabel: null` — and this component says so
 * instead of inheriting the source recommendation's label.
 */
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
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
          Amended · Not ranked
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
      Confidence label {confidenceLabel} earned from rank stability{' '}
      {rankStability !== undefined ? rankStability.toFixed(2) : '—'} across 12
      parameter perturbations — not asserted.
    </p>
  );
}
