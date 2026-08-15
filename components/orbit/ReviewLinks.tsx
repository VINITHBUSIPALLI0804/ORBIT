import Link from 'next/link';

const linkClass =
  'inline-flex items-center justify-center border border-orbit-border-strong px-5 py-3 text-xs font-medium text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

export default function ReviewLinks({ hasApproved }: { hasApproved: boolean }) {
  return (
    <section aria-label="Navigation" className="border-t border-orbit-border pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-orbit-ink-faint">
            Continue reviewing
          </p>
          <p className="text-sm text-orbit-ink-dim">
            Return to Command Center to view updated system readiness, or re-evaluate in Scenario Lab.
          </p>
        </div>

        <nav aria-label="Review navigation" className="flex flex-wrap gap-3">
          <Link href="/command" className={linkClass}>
            Command Center
          </Link>
          <Link href="/decide" className={linkClass}>
            Decision Engine
          </Link>
          <Link href="/simulate" className={linkClass}>
            Scenario Lab
          </Link>
        </nav>
      </div>
    </section>
  );
}
