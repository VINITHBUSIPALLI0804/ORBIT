import type { BlockedPair } from '@/components/orbit/HomeThesis';

/**
 * One solver-derived example that replacement crude is not fully fungible.
 * The pair is selected from the solver's own slate checks; every value here is
 * the supplier's, the plant's, or the reason verbatim from the solver.
 */
export default function SlateShowcase({ pair }: { pair: BlockedPair | null }) {
  if (!pair) return null;

  const { supplier, facility, check } = pair;

  return (
    <section aria-labelledby="slate-showcase-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="slate-showcase-heading"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          PHYSICAL METALLURGY · SLATE COMPATIBILITY
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Fungibility limits
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <article className="flex-1 border border-orbit-red/40 bg-orbit-panel p-5 sm:p-6 border-l-2 border-l-orbit-red">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-base sm:text-lg font-medium text-orbit-ink">
                {supplier.name} ({supplier.grade}) <span className="text-orbit-ink-faint">→</span>{' '}
                <span className="text-orbit-red font-semibold">{facility.name}</span>
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                {supplier.apiGravity.toFixed(1)}° API vs {facility.slateEnvelope.apiMax.toFixed(1)}° API max
                <span className="mx-2 text-orbit-border-strong" aria-hidden="true">
                  ·
                </span>
                {supplier.sulphurPct.toFixed(2)}% S vs {facility.slateEnvelope.sulphurMax.toFixed(2)}% S max
              </p>
            </div>
            <span className="border border-orbit-red/40 bg-orbit-red/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-red">
              BLOCKED ON SLATE
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-orbit-ink-dim border-t border-orbit-border pt-3">
            {check.reason}
          </p>
        </article>

        <div className="lg:w-80 flex flex-col justify-center border border-orbit-border bg-orbit-panel-raised p-5 sm:p-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
            Key Operational Insight
          </p>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-orbit-ink">
            More global supply capacity does not mean more usable supply. A replacement barrel
            must be accepted by the receiving refinery&apos;s metallurgy.
          </p>
        </div>
      </div>
    </section>
  );
}
