import Link from 'next/link';
import type { PrototypeDecisionRecord } from '@/lib/decisionVault';

const primary =
  'inline-flex items-center justify-center border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

const secondary =
  'inline-flex items-center justify-center border border-orbit-border-strong px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

/**
 * Command Center action rail — guides operator through the sequential decision journey.
 */
export default function CommandActions({ record }: { record: PrototypeDecisionRecord | null }) {
  const approved = record?.status === 'approved';

  return (
    <section aria-label="Operational next steps" className="border-t border-orbit-border pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-orbit-ink-faint">
            OPERATIONAL STAGE NAVIGATION
          </p>
          <p className="text-sm text-orbit-ink-dim">
            Progress to exposure analysis or jump directly to strategy review.
          </p>
        </div>

        <nav aria-label="Command actions" className="flex flex-wrap gap-3">
          <Link href="/network" className={secondary}>
            Explore Network (Stage 02) →
          </Link>
          <Link href="/simulate" className={secondary}>
            Stress Scenario (Stage 03) →
          </Link>
          <Link href="/decide" className={primary}>
            Decision Engine (Stage 04) →
          </Link>
          {approved && (
            <Link href="/ledger" className={secondary}>
              Ledger (Stage 05) →
            </Link>
          )}
        </nav>
      </div>
    </section>
  );
}
