import type { SolvedState } from '@/types/orbit';

/**
 * Command Center masthead: scenario context on the left, live network status
 * on the right. "AT RISK" / "WITHIN WINDOW" is carried in text as well as
 * color so it is never color-only.
 */
export default function CommandHeader({ solved }: { solved: SolvedState }) {
  const breached = solved.daysToFirstBreach !== null;

  return (
    <section className="flex flex-col gap-4 border-b border-orbit-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink">
          Command Center
        </h1>
        <p className="mt-1 text-sm text-orbit-ink-dim">
          Hormuz · Disrupted — {solved.scenario.durationDays}-day corridor closure
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
          {breached
            ? `First breach in ${Math.round(solved.daysToFirstBreach!)} days at ${solved.bindingConstraint}.`
            : 'No breach within the horizon.'}
        </p>
      </div>

      <div
        role="status"
        className={[
          'flex items-center gap-2 self-start rounded-sm border px-3 py-2 sm:self-auto',
          breached ? 'border-orbit-red/40 bg-orbit-red/10' : 'border-orbit-green/40 bg-orbit-green/10',
        ].join(' ')}
      >
        <span
          className={['h-1.5 w-1.5 shrink-0 rounded-full', breached ? 'bg-orbit-red' : 'bg-orbit-green'].join(' ')}
          aria-hidden="true"
        />
        <span
          className={[
            'font-mono text-xs font-medium uppercase tracking-[0.14em]',
            breached ? 'text-orbit-red' : 'text-orbit-green',
          ].join(' ')}
        >
          Network status · {breached ? 'at risk' : 'within window'}
        </span>
      </div>
    </section>
  );
}
