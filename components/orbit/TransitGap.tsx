import type { TransitGap } from '@/types/orbit';

export interface BlockedLaneView {
  headroomKbd: number;
  supplierGrade: string;
  apiGravity: number;
  facilityName: string;
  apiMax: number;
}

/**
 * Signature Transit Gap visualization.
 * Contrasts arrival timelines and highlights why inventory buffers are required.
 */
export default function TransitGapPanel({
  transitGap,
  blocked,
}: {
  transitGap: TransitGap;
  blocked: BlockedLaneView | null;
}) {
  const {
    disruptedTransitDays,
    replacementTransitDays,
    transitGapDays,
    admissibleReplacementKbd,
    blockedByslateKbd,
  } = transitGap;

  const maxDay = Math.max(replacementTransitDays * 1.15, disruptedTransitDays + 1, 1);
  const originalPct = (disruptedTransitDays / maxDay) * 100;
  const replacementPct = (replacementTransitDays / maxDay) * 100;

  return (
    <section aria-labelledby="transit-gap-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="transit-gap-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
        >
          SIGNATURE DIFFERENTIATOR · THE TRANSIT GAP
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Physical Arrival Differential
        </span>
      </div>
      <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-orbit-ink-dim leading-relaxed">
        Replacement cargoes take longer sea routes outside the Persian Gulf.
        Working tank stock is the only physical buffer that can span the arrival differential between them.
      </p>

      {/* Timeline Graphic Bar */}
      <div className="mt-8 border border-orbit-border bg-orbit-panel p-6 sm:p-8">
        <div className="space-y-6">
          {/* Disrupted Flow Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="w-32 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-faint">
              ORIGINAL FLOW
            </span>
            <div className="relative h-9 flex-1 bg-orbit-bg/80 border border-orbit-border/60 rounded-xs">
              <div
                className="absolute inset-y-0 left-0 flex items-center justify-end bg-orbit-ink-dim/30 pr-3 transition-[width] duration-500 ease-out border-r border-orbit-ink-dim"
                style={{ width: `${originalPct}%` }}
              >
                <span className="whitespace-nowrap font-mono text-[11px] font-medium text-orbit-ink">
                  {disruptedTransitDays.toFixed(1)}d
                </span>
              </div>
            </div>
          </div>

          {/* Gap Indicator Area */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="w-32 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-amber">
              TRANSIT GAP
            </span>
            <div className="relative h-8 flex-1">
              <div
                className="absolute top-1/2 border-t-2 border-dashed border-orbit-amber transition-[left,width] duration-500 ease-out"
                style={{ left: `${originalPct}%`, width: `${Math.max(0, replacementPct - originalPct)}%` }}
                aria-hidden="true"
              />
              <span
                className="absolute top-0 -translate-y-1 -translate-x-1/2 whitespace-nowrap rounded-xs border border-orbit-amber/60 bg-orbit-panel-raised px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-orbit-amber shadow-sm"
                style={{ left: `${(originalPct + replacementPct) / 2}%` }}
              >
                {transitGapDays.toFixed(1)} DAYS BUFFER GAP
              </span>
            </div>
          </div>

          {/* Replacement Flow Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="w-32 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-faint">
              REPLACEMENT FLOW
            </span>
            <div className="relative h-9 flex-1 bg-orbit-bg/80 border border-orbit-border/60 rounded-xs">
              <div
                className="absolute inset-y-0 left-0 bg-orbit-border-strong/40"
                style={{ width: `${originalPct}%` }}
                aria-hidden="true"
              />
              <div
                className="absolute inset-y-0 flex items-center justify-end bg-orbit-amber/20 border-r-2 border-orbit-amber pr-3 transition-[left,width] duration-500 ease-out"
                style={{ left: `${originalPct}%`, width: `${Math.max(0, replacementPct - originalPct)}%` }}
              >
                <span className="whitespace-nowrap font-mono text-[11px] font-medium text-orbit-amber">
                  {replacementTransitDays.toFixed(1)}d
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint border-t border-orbit-border pt-4">
          Tank inventory must physically bridge this {transitGapDays.toFixed(1)}-day window
        </p>
      </div>

      {/* Metrics Row */}
      <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        <div className="bg-orbit-panel p-5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Original Arrival
          </dt>
          <dd className="mt-1 font-mono text-3xl font-light tabular-nums text-orbit-ink">
            {disruptedTransitDays.toFixed(1)}
            <span className="ml-1 text-xs uppercase text-orbit-ink-faint">days</span>
          </dd>
        </div>
        <div className="bg-orbit-panel-raised p-5 border-t-2 border-t-orbit-amber">
          <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-amber">
            The Transit Gap
          </dt>
          <dd className="mt-1 font-mono text-3xl font-normal tabular-nums text-orbit-amber">
            {transitGapDays.toFixed(1)}
            <span className="ml-1 text-xs uppercase text-orbit-amber/80">days</span>
          </dd>
        </div>
        <div className="bg-orbit-panel p-5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Replacement Arrival
          </dt>
          <dd className="mt-1 font-mono text-3xl font-light tabular-nums text-orbit-ink">
            {replacementTransitDays.toFixed(1)}
            <span className="ml-1 text-xs uppercase text-orbit-ink-faint">days</span>
          </dd>
        </div>
      </dl>

      {/* Admissibility Breakdown */}
      <div className="mt-4 flex flex-col gap-4 border border-orbit-border bg-orbit-panel p-5 sm:flex-row sm:items-center sm:justify-between">
        <dl className="flex gap-8">
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Reachable Replacement
            </dt>
            <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-orbit-green">
              {admissibleReplacementKbd.toFixed(1)} kbd
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Blocked on Slate
            </dt>
            <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-orbit-red">
              {blockedByslateKbd.toFixed(1)} kbd
            </dd>
          </div>
        </dl>

        {blocked && (
          <p className="max-w-md text-xs leading-relaxed text-orbit-ink-dim sm:text-right border-t border-orbit-border pt-3 sm:border-t-0 sm:pt-0">
            <span className="text-orbit-red font-semibold">{blocked.headroomKbd.toFixed(1)} kbd</span> of{' '}
            {blocked.supplierGrade} ({blocked.apiGravity.toFixed(1)}° API) exceeds{' '}
            {blocked.facilityName}&apos;s ≤{blocked.apiMax.toFixed(1)}° API metallurgical limit.
          </p>
        )}
      </div>
    </section>
  );
}
