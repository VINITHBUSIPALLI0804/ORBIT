import type { SolvedState } from '@/types/orbit';

/**
 * Command Center masthead: operational question ("WHERE ARE WE?"),
 * scenario context, and live status badge.
 */
export default function CommandHeader({ solved }: { solved: SolvedState }) {
  const breached = solved.daysToFirstBreach !== null;

  return (
    <section className="flex flex-col gap-4 border-b border-orbit-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" aria-hidden="true" />
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint">
            OPERATIONAL COMMAND CENTER · STAGE 01
          </p>
        </div>
        <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-orbit-ink">
          Where are we?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-2xl">
          Hormuz closure active. {solved.scenario.durationDays}-day disruption window modeled across all import routes,
          refinery storage caverns, and contracted demand commitments.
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
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em]">
          NETWORK STATUS · {breached ? 'AT RISK (BREACH DETECTED)' : 'WITHIN RESILIENCE WINDOW'}
        </span>
      </div>
    </section>
  );
}
