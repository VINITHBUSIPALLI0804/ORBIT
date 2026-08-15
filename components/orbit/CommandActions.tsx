import Link from 'next/link';
import type { PrototypeDecisionRecord } from '@/lib/decisionVault';

const primary =
  'inline-block border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

const secondary =
  'inline-block border border-orbit-border-strong px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-ink-dim hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

/**
 * The Command Center's action rail — it sends the user to the other screens;
 * it does not become another Decision Engine.
 */
export default function CommandActions({ record }: { record: PrototypeDecisionRecord | null }) {
  const approved = record?.status === 'approved';

  return (
    <nav aria-label="Command actions" className="flex flex-wrap gap-3 border-t border-orbit-border pt-6">
      <Link href="/network" className={secondary}>
        Explore network →
      </Link>
      <Link href="/simulate" className={secondary}>
        Stress scenario →
      </Link>
      <Link href="/decide" className={primary}>
        Review response →
      </Link>
      {approved && (
        <Link href="/ledger" className={secondary}>
          View decision record →
        </Link>
      )}
    </nav>
  );
}
