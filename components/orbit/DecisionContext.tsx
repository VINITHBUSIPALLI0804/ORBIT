import type { Scenario, SolvedState } from '@/types/orbit';

/**
 * Entry context for the Decision Engine: the consequence the operator is
 * deciding against. Every number is the solver's — the do-nothing DTFB and its
 * binding constraint — never hard-coded.
 */
export default function DecisionContext({
  scenario,
  solved,
}: {
  scenario: Scenario;
  solved: SolvedState;
}) {
  return (
    <section aria-labelledby="decision-context-heading" className="space-y-6">
      <div>
        <h2
          id="decision-context-heading"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          Current network
        </h2>
        <div className="mt-2 flex flex-wrap items-end gap-x-10 gap-y-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              Corridor
            </div>
            <div className="mt-0.5 text-2xl font-medium tracking-tight text-orbit-ink">Hormuz</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              Disruption
            </div>
            <div className="mt-0.5 text-2xl font-medium tracking-tight text-orbit-ink">
              {scenario.durationDays}-day closure
            </div>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2">
        <div className="bg-orbit-panel px-5 py-4 sm:px-6">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            First breach
          </dt>
          <dd className="mt-1 font-mono text-3xl tracking-tight text-orbit-ink tabular-nums sm:text-4xl">
            {solved.daysToFirstBreach !== null
              ? `${Math.round(solved.daysToFirstBreach)} days`
              : 'No breach within horizon'}
          </dd>
        </div>
        <div className="bg-orbit-panel px-5 py-4 sm:px-6">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Binding constraint
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">
            {solved.bindingConstraint}
          </dd>
        </div>
      </dl>
    </section>
  );
}
