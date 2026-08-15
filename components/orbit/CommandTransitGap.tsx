import Link from 'next/link';
import type { SolvedState } from '@/types/orbit';

const labelClass = 'font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const linkClass =
  'inline-block self-start border border-orbit-amber px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-amber hover:bg-orbit-amber/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

/**
 * The signature Transit Gap, summarized for the executive view — the full
 * visualization lives in the Scenario Lab.
 */
export default function CommandTransitGap({ solved }: { solved: SolvedState }) {
  const {
    disruptedTransitDays,
    replacementTransitDays,
    transitGapDays,
    admissibleReplacementKbd,
    blockedByslateKbd,
  } = solved.transitGap;

  return (
    <section
      aria-labelledby="command-transit-gap-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <h2
        id="command-transit-gap-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Transit gap
      </h2>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
        <div>
          <dt className={labelClass}>Original arrival</dt>
          <dd className="mt-0.5 font-mono text-2xl tabular-nums text-orbit-ink">
            {disruptedTransitDays.toFixed(1)}
            <span className="ml-1 text-sm text-orbit-ink-faint">days</span>
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-amber">Gap</dt>
          <dd className="mt-0.5 font-mono text-2xl tabular-nums text-orbit-amber">
            {transitGapDays.toFixed(1)}
            <span className="ml-1 text-sm text-orbit-amber/70">days</span>
          </dd>
        </div>
        <div>
          <dt className={labelClass}>Replacement arrival</dt>
          <dd className="mt-0.5 font-mono text-2xl tabular-nums text-orbit-ink">
            {replacementTransitDays.toFixed(1)}
            <span className="ml-1 text-sm text-orbit-ink-faint">days</span>
          </dd>
        </div>
        <div>
          <dt className={labelClass}>Reachable replacement</dt>
          <dd className="mt-0.5 font-mono text-sm tabular-nums text-orbit-green">
            {admissibleReplacementKbd.toFixed(1)} kbd
          </dd>
          <dt className={labelClass + ' mt-2'}>Blocked by slate</dt>
          <dd className="mt-0.5 font-mono text-sm tabular-nums text-orbit-red">
            {blockedByslateKbd.toFixed(1)} kbd
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-3 border-t border-orbit-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-orbit-ink-dim">
          Replacement cargo arrives later than the disrupted flow; inventory
          bridges the window between them.
        </p>
        <Link href="/simulate" className={linkClass}>
          View scenario →
        </Link>
      </div>
    </section>
  );
}
