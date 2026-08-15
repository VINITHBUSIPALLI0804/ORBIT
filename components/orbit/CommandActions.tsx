import Link from 'next/link';
import type { PrototypeDecisionRecord } from '@/lib/decisionVault';

const primary =
  'inline-flex items-center justify-center border border-orbit-amber bg-orbit-amber px-6 py-3 text-xs font-semibold text-orbit-bg hover:bg-orbit-amber/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

const secondary =
  'inline-flex items-center justify-center border border-orbit-border-strong px-5 py-3 text-xs font-medium text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

export default function CommandActions({ record }: { record: PrototypeDecisionRecord | null }) {
  const approved = record?.status === 'approved';

  return (
    <section aria-label="Navigation" className="border-t border-orbit-border pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-orbit-ink-faint">
            Continue your analysis
          </p>
          <p className="text-sm text-orbit-ink-dim">
            Explore the network, stress-test scenarios, or review the recommended response.
          </p>
        </div>

        <nav aria-label="Command actions" className="flex flex-wrap gap-3">
          <Link href="/network" className={secondary}>
            Network
          </Link>
          <Link href="/simulate" className={secondary}>
            Scenario
          </Link>
          <Link href="/decide" className={primary}>
            Decision Engine
          </Link>
          {approved && (
            <Link href="/ledger" className={secondary}>
              Ledger
            </Link>
          )}
        </nav>
      </div>
    </section>
  );
}
