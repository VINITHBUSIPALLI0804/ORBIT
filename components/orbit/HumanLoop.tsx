import Link from 'next/link';

/**
 * The decision philosophy: the system ranks responses; the human disposes.
 * Nothing is autonomous — every recommendation can be amended, re-solved, and
 * approved or rejected.
 */
export default function HumanLoop() {
  return (
    <section aria-labelledby="human-loop-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="human-loop-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Human in the loop
      </h2>

      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <p className="text-3xl font-medium leading-tight tracking-tight text-orbit-ink sm:text-4xl">
          ORBIT recommends.
          <br />
          <span className="text-orbit-amber">Humans decide.</span>
        </p>

        <div className="max-w-md">
          <p className="text-sm leading-relaxed text-orbit-ink-dim">
            The system ranks constrained responses, but the decision-maker can
            amend the action sequence, re-solve the consequence, and approve or
            reject the result.
          </p>
          <Link
            href="/decide"
            className="mt-5 inline-block border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            Open the Decision Engine →
          </Link>
        </div>
      </div>
    </section>
  );
}
