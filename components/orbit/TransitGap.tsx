import type { TransitGap } from '@/types/orbit';

export interface BlockedLaneView {
  headroomKbd: number;
  supplierGrade: string;
  apiGravity: number;
  facilityName: string;
  apiMax: number;
}

/**
 * The signature visualization of the page. Every position, label and
 * statistic is a direct function of `solved.transitGap` (and, for the
 * blocked-grade note, the solver's own slate matrix via
 * `findReplacementLanes`) — nothing here is invented. Framed as a section in
 * its own right, not a boxed card, so it reads as the centrepiece of the
 * page rather than one tile among many.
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

  const maxDay = Math.max(replacementTransitDays * 1.1, disruptedTransitDays + 1, 1);
  const originalPct = (disruptedTransitDays / maxDay) * 100;
  const replacementPct = (replacementTransitDays / maxDay) * 100;

  return (
    <section aria-labelledby="transit-gap-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="transit-gap-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Transit gap
      </h2>
      <p className="mt-1.5 max-w-lg text-sm text-orbit-ink-dim">
        Replacement cargo arrives later than the disrupted flow. Inventory bridges the gap between
        them.
      </p>

      <div className="mt-10 space-y-1">
        <div className="flex items-center gap-3">
          <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint sm:w-28">
            Original
          </span>
          <div className="relative h-7 flex-1 bg-orbit-bg">
            <div
              className="absolute inset-y-0 left-0 flex items-center justify-end bg-orbit-amber pr-2 transition-[width] duration-500 ease-out"
              style={{ width: `${originalPct}%` }}
            >
              <span className="whitespace-nowrap font-mono text-[10px] font-medium text-orbit-bg">
                {disruptedTransitDays.toFixed(1)}d
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="w-20 shrink-0 sm:w-28" aria-hidden="true" />
          <div className="relative h-7 flex-1">
            <div
              className="absolute top-1/2 border-t border-dashed border-orbit-ink-faint transition-[left,width] duration-500 ease-out"
              style={{ left: `${originalPct}%`, width: `${Math.max(0, replacementPct - originalPct)}%` }}
              aria-hidden="true"
            />
            <span
              className="absolute top-full mt-1 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.06em] text-orbit-amber transition-[left] duration-500 ease-out"
              style={{ left: `${(originalPct + replacementPct) / 2}%` }}
            >
              {transitGapDays.toFixed(1)}d gap
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-6">
          <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint sm:w-28">
            Replacement
          </span>
          <div className="relative h-7 flex-1 bg-orbit-bg">
            <div
              className="absolute inset-y-0 left-0 bg-orbit-border-strong transition-[width] duration-500 ease-out"
              style={{ width: `${originalPct}%` }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-y-0 flex items-center justify-end bg-orbit-red/70 pr-2 transition-[left,width] duration-500 ease-out"
              style={{ left: `${originalPct}%`, width: `${Math.max(0, replacementPct - originalPct)}%` }}
            >
              <span className="whitespace-nowrap font-mono text-[10px] font-medium text-orbit-ink">
                {replacementTransitDays.toFixed(1)}d
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
        Inventory bridges this window
      </p>

      <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-orbit-border pt-6">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
            Original arrival
          </dt>
          <dd className="mt-1 font-mono text-2xl text-orbit-ink sm:text-3xl">
            {disruptedTransitDays.toFixed(1)}
            <span className="ml-1 text-sm text-orbit-ink-faint">days</span>
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-amber">
            Transit gap
          </dt>
          <dd className="mt-1 font-mono text-2xl text-orbit-amber sm:text-3xl">
            {transitGapDays.toFixed(1)}
            <span className="ml-1 text-sm text-orbit-amber/70">days</span>
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
            Replacement arrival
          </dt>
          <dd className="mt-1 font-mono text-2xl text-orbit-ink sm:text-3xl">
            {replacementTransitDays.toFixed(1)}
            <span className="ml-1 text-sm text-orbit-ink-faint">days</span>
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-4 border-t border-orbit-border pt-5 sm:flex-row sm:items-start sm:justify-between">
        <dl className="flex gap-8">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
              Reachable
            </dt>
            <dd className="mt-0.5 font-mono text-sm text-orbit-green">
              {admissibleReplacementKbd.toFixed(1)} kbd
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
              Blocked by slate
            </dt>
            <dd className="mt-0.5 font-mono text-sm text-orbit-red">
              {blockedByslateKbd.toFixed(1)} kbd
            </dd>
          </div>
        </dl>

        {blocked && (
          <p className="max-w-sm text-xs leading-relaxed text-orbit-ink-dim sm:text-right">
            <span className="text-orbit-red">{blocked.headroomKbd.toFixed(1)} kbd</span> of{' '}
            {blocked.supplierGrade} ({blocked.apiGravity.toFixed(1)}° API) exceeds{' '}
            {blocked.facilityName}&apos;s ≤{blocked.apiMax.toFixed(1)}° API envelope — not every
            barrel can replace every barrel.
          </p>
        )}
      </div>
    </section>
  );
}
