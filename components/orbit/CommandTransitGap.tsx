import Link from 'next/link';
import type { SolvedState } from '@/types/orbit';

const labelClass = 'font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint';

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
      <div className="flex items-center justify-between border-b border-orbit-border pb-3">
        <h2
          id="command-transit-gap-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-amber"
        >
          TRANSIT GAP SUMMARY
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Arrival Timeline
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div className="border border-orbit-border bg-orbit-bg/50 p-3 rounded-xs">
          <dt className={labelClass}>Disrupted Flow Arrival</dt>
          <dd className="mt-1 font-mono text-2xl font-light tabular-nums text-orbit-ink">
            {disruptedTransitDays.toFixed(1)}
            <span className="ml-1 text-xs uppercase text-orbit-ink-faint">days</span>
          </dd>
          <p className="mt-1 text-[10px] text-orbit-ink-faint">Hormuz passage in transit</p>
        </div>

        <div className="border border-orbit-amber/40 bg-orbit-amber/5 p-3 rounded-xs">
          <dt className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-orbit-amber">
            The Transit Gap
          </dt>
          <dd className="mt-1 font-mono text-2xl font-normal tabular-nums text-orbit-amber">
            {transitGapDays.toFixed(1)}
            <span className="ml-1 text-xs uppercase text-orbit-amber/80">days</span>
          </dd>
          <p className="mt-1 text-[10px] text-orbit-amber/80">Buffer required from tanks</p>
        </div>

        <div className="border border-orbit-border bg-orbit-bg/50 p-3 rounded-xs">
          <dt className={labelClass}>Replacement Flow Arrival</dt>
          <dd className="mt-1 font-mono text-2xl font-light tabular-nums text-orbit-ink">
            {replacementTransitDays.toFixed(1)}
            <span className="ml-1 text-xs uppercase text-orbit-ink-faint">days</span>
          </dd>
          <p className="mt-1 text-[10px] text-orbit-ink-faint">Alternative sea routes</p>
        </div>

        <div className="border border-orbit-border bg-orbit-bg/50 p-3 rounded-xs">
          <dt className={labelClass}>Replacement Grade Status</dt>
          <dd className="mt-1 flex items-baseline justify-between font-mono text-xs tabular-nums text-orbit-green">
            <span>Reachable:</span>
            <span>{admissibleReplacementKbd.toFixed(1)} kbd</span>
          </dd>
          <dd className="mt-0.5 flex items-baseline justify-between font-mono text-xs tabular-nums text-orbit-red">
            <span>Blocked by Slate:</span>
            <span>{blockedByslateKbd.toFixed(1)} kbd</span>
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-3 border-t border-orbit-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-orbit-ink-dim max-w-sm">
          Working inventories must span this 16.1-day hole before replacement voyages land.
        </p>
        <Link
          href="/simulate"
          className="inline-flex items-center self-start border border-orbit-border-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink hover:border-orbit-amber hover:text-orbit-amber transition-colors"
        >
          Explore in Scenario Lab →
        </Link>
      </div>
    </section>
  );
}
