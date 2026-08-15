import Link from 'next/link';

const linkClass =
  'inline-flex items-center justify-center border border-orbit-border-strong px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function ReviewLinks({ hasApproved }: { hasApproved: boolean }) {
  return (
    <section aria-label="Ledger navigation exits" className="border-t border-orbit-border pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-orbit-ink-faint">
            OPERATIONAL EXIT ROUTES
          </p>
          <p className="text-sm text-orbit-ink-dim">
            Return to Command Center to view updated system readiness, or re-evaluate in Scenario Lab.
          </p>
        </div>

        <nav aria-label="Review navigation" className="flex flex-wrap gap-3">
          <Link href="/command" className={linkClass}>
            Command Center (Stage 01) →
          </Link>
          <Link href="/decide" className={linkClass}>
            Decision Engine (Stage 04) →
          </Link>
          <Link href="/simulate" className={linkClass}>
            Scenario Lab (Stage 03) →
          </Link>
        </nav>
      </div>
    </section>
  );
}
