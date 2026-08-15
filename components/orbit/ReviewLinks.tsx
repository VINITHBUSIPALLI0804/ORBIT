import Link from 'next/link';

/**
 * The ledger's exits: review or re-open the response in the Decision Engine,
 * and jump straight to the approved record when one exists this session.
 */
export default function ReviewLinks({ hasApproved }: { hasApproved: boolean }) {
  return (
    <section aria-labelledby="review-links-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="review-links-heading"
        className="sr-only"
      >
        Review the response
      </h2>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/decide"
          className="border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
        >
          Review response →
        </Link>
        {hasApproved && (
          <a
            href="#decision-record"
            className="border border-orbit-border-strong px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            View approved response
          </a>
        )}
      </div>
    </section>
  );
}
