import type { TransitGap } from '@/types/orbit';

/**
 * ORBIT's signature concept, from the solver's own transit-gap computation:
 * original arrival vs replacement arrival. The gap is what inventory must
 * bridge — a slower arrival is not an arrival.
 */
export default function TransitGapBreakdown({ transitGap }: { transitGap: TransitGap }) {
  const metrics = [
    {
      label: 'DISRUPTED FLOW ARRIVAL',
      sub: 'Hormuz voyages in transit',
      value: transitGap.disruptedTransitDays.toFixed(1),
      unit: 'DAYS',
      highlight: false,
    },
    {
      label: 'REPLACEMENT FLOW ARRIVAL',
      sub: 'Longer voyages outside corridor',
      value: transitGap.replacementTransitDays.toFixed(1),
      unit: 'DAYS',
      highlight: false,
    },
    {
      label: 'TRANSIT GAP',
      sub: 'Inventory must bridge this interval',
      value: transitGap.transitGapDays.toFixed(1),
      unit: 'DAYS',
      highlight: true,
    },
  ];

  return (
    <section aria-labelledby="transit-gap-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="transit-gap-heading"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          SIGNATURE DIFFERENTIATOR · THE TRANSIT GAP
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Physical arrival differential
        </span>
      </div>

      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
        Replacement supply may exist on global markets, but it cannot arrive when the original
        cargo would have landed. That waiting time is the <span className="text-orbit-amber font-medium">Transit Gap</span> — and
        working inventory is the only buffer that can span it.
      </p>

      <div className="mt-6 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className={`p-5 sm:p-6 transition-colors ${
              m.highlight ? 'bg-orbit-panel-raised border-t-2 border-t-orbit-amber' : 'bg-orbit-panel'
            }`}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
              {m.label}
            </p>
            <p className="mt-0.5 text-xs text-orbit-ink-dim">{m.sub}</p>
            <div className="mt-4 flex items-baseline gap-2">
              <span
                className={`text-4xl sm:text-5xl font-light tabular-nums tracking-tight ${
                  m.highlight ? 'text-orbit-amber font-normal' : 'text-orbit-ink'
                }`}
              >
                {m.value}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-orbit-ink-dim">
                {m.unit}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
