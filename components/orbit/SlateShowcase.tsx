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
    <section aria-labelledby="slate-showcase-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="slate-showcase-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Not every barrel is a substitute
      </h2>

      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start">
        <article className="flex-1 border border-orbit-red/40 bg-orbit-panel px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-lg leading-tight text-orbit-ink">
                {supplier.grade} <span className="text-orbit-ink-faint">→</span>{' '}
                <span className="text-orbit-red">{facility.name}</span>
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                {supplier.apiGravity.toFixed(1)}° API vs {facility.slateEnvelope.apiMax.toFixed(1)}° API maximum
                <span className="mx-2 text-orbit-border-strong" aria-hidden="true">
                  ·
                </span>
                {supplier.sulphurPct.toFixed(2)}% S vs {facility.slateEnvelope.sulphurMax.toFixed(2)}% S maximum
              </p>
            </div>
            <span className="border border-orbit-red/40 bg-orbit-red/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-red">
              Blocked
            </span>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-orbit-ink-dim">{check.reason}</p>
        </article>

        <div className="max-w-sm border-l-2 border-orbit-amber pl-4">
          <p className="text-sm leading-relaxed text-orbit-ink-dim">
            More supply capacity does not automatically mean more usable supply.
            A replacement barrel has to be accepted by the plant that has to
            process it.
          </p>
        </div>
      </div>
    </section>
  );
}
