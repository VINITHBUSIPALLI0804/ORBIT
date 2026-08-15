import type { TransitGap } from '@/types/orbit';

/**
 * The signature visual: the disrupted lane's last arrival, the replacement
 * lane's first arrival, and the hole between them that inventory has to
 * bridge. Every position and label is a percentage of the same day-axis
 * scale, driven entirely by `solved.transitGap` — nothing here is drawn from
 * an invented number.
 */
export default function TransitGapPanel({ transitGap }: { transitGap: TransitGap }) {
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
    <div className="border border-orbit-border bg-orbit-panel p-4 sm:p-6">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
        Transit gap
      </h3>
      <p className="mt-1 max-w-md text-sm text-orbit-ink-dim">
        Replacement cargo arrives later than the disrupted flow. Inventory must bridge the gap.
      </p>

      <div className="mt-8 space-y-1">
        <div className="flex items-center gap-3">
          <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint sm:w-28">
            Original
          </span>
          <div className="relative h-6 flex-1 bg-orbit-bg">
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
              className="absolute top-full mt-1 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.06em] text-orbit-ink-faint transition-[left] duration-500 ease-out"
              style={{ left: `${(originalPct + replacementPct) / 2}%` }}
            >
              {transitGapDays.toFixed(1)}d gap
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-5">
          <span className="w-20 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint sm:w-28">
            Replacement
          </span>
          <div className="relative h-6 flex-1 bg-orbit-bg">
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

      <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-orbit-border pt-4">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
            Original arrival
          </dt>
          <dd className="mt-1 font-mono text-base text-orbit-ink sm:text-lg">
            {disruptedTransitDays.toFixed(1)} days
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-amber">
            Transit gap
          </dt>
          <dd className="mt-1 font-mono text-base text-orbit-amber sm:text-lg">
            {transitGapDays.toFixed(1)} days
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
            Replacement arrival
          </dt>
          <dd className="mt-1 font-mono text-base text-orbit-ink sm:text-lg">
            {replacementTransitDays.toFixed(1)} days
          </dd>
        </div>
      </dl>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="border border-orbit-border px-3 py-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
            Replacement reachable
          </div>
          <div className="mt-0.5 font-mono text-sm text-orbit-green">
            {admissibleReplacementKbd.toFixed(1)} kbd
          </div>
        </div>
        <div className="border border-orbit-border px-3 py-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
            Blocked by slate
          </div>
          <div className="mt-0.5 font-mono text-sm text-orbit-red">{blockedByslateKbd.toFixed(1)} kbd</div>
        </div>
      </div>
    </div>
  );
}
