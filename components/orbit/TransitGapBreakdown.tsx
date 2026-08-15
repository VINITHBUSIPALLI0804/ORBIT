import type { TransitGap } from '@/types/orbit';

/**
 * ORBIT's signature concept, from the solver's own transit-gap computation:
 * original arrival vs replacement arrival. The gap is what inventory must
 * bridge — a slower arrival is not an arrival.
 */
export default function TransitGapBreakdown({ transitGap }: { transitGap: TransitGap }) {
  const metrics = [
    { label: 'Original arrival', value: transitGap.disruptedTransitDays, highlight: false },
    { label: 'Replacement', value: transitGap.replacementTransitDays, highlight: false },
    { label: 'Transit gap', value: transitGap.transitGapDays, highlight: true },
  ];

  return (
    <section aria-labelledby="transit-gap-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="transit-gap-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        The transit gap
      </h2>

      <div className="mt-4 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className={`bg-orbit-panel px-5 py-5 sm:px-6 ${m.highlight ? 'bg-orbit-amber/5' : ''}`}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
              {m.label}
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span
                className={`text-3xl font-medium tabular-nums ${
                  m.highlight ? 'text-orbit-amber' : 'text-orbit-ink'
                }`}
              >
                {m.value.toFixed(1)}
              </span>
              <span className="text-xs text-orbit-ink-faint">days</span>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
        Replacement supply may exist, but it does not arrive when the original
        supply would have. That waiting time is the transit gap — and inventory
        is the buffer that has to span it.
      </p>
    </section>
  );
}
