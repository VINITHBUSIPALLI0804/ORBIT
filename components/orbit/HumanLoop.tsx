import Link from 'next/link';

export default function HumanLoop() {
  return (
    <section aria-labelledby="human-loop-heading" className="border-t border-orbit-border pt-10">
      <h2
        id="human-loop-heading"
        className="text-sm font-semibold text-orbit-ink-faint"
      >
        The human operator decides
      </h2>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border border-orbit-border bg-orbit-panel p-6 sm:p-8">
        <div>
          <p className="text-3xl font-medium leading-tight tracking-tight text-orbit-ink sm:text-4xl">
            ORBIT recommends.<br />
            <span className="text-orbit-amber">Humans decide.</span>
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-orbit-ink-dim">
            The system solves and ranks multi-action strategy candidates against strict physical constraints.
            Operators can selectively remove actions, inspect the re-solved trade-offs, and record frozen
            decisions to the Ledger.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link
            href="/decide"
            className="inline-flex items-center justify-center border border-orbit-amber bg-orbit-amber px-6 py-3 text-xs font-semibold text-orbit-bg hover:bg-orbit-amber/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            Decision Engine
          </Link>
          <Link
            href="/ledger"
            className="inline-flex items-center justify-center border border-orbit-border-strong px-5 py-3 text-xs text-orbit-ink-dim hover:border-orbit-amber hover:text-orbit-ink transition-colors"
          >
            View Ledger
          </Link>
        </div>
      </div>
    </section>
  );
}
