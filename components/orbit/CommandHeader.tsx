import type { SolvedState } from '@/types/orbit';

export default function CommandHeader({ solved }: { solved: SolvedState }) {
  const breached = solved.daysToFirstBreach !== null;

  return (
    <section className="flex flex-col gap-4 border-b border-orbit-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-orbit-ink">
          Command Center
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-2xl">
          Hormuz closure active. {solved.scenario.durationDays}-day disruption window modeled across all import routes,
          refinery storage, and contracted demand.
        </p>
      </div>

      <div
        role="status"
        className={[
          'flex items-center gap-2 self-start rounded-sm border px-3 py-2 sm:self-auto shrink-0',
          breached
            ? 'border-orbit-red/50 bg-orbit-red/10 text-orbit-red'
            : 'border-orbit-green/50 bg-orbit-green/10 text-orbit-green',
        ].join(' ')}
      >
        <span
          className={[
            'h-2 w-2 shrink-0 rounded-full',
            breached ? 'bg-orbit-red animate-pulse' : 'bg-orbit-green',
          ].join(' ')}
          aria-hidden="true"
        />
        <span className="text-xs font-semibold">
          {breached ? 'Breach detected' : 'Within resilience window'}
        </span>
      </div>
    </section>
  );
}
