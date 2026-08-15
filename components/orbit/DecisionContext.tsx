import type { Scenario, SolvedState } from '@/types/orbit';

/**
 * Entry context for the Decision Engine: the consequence the operator is
 * deciding against. Every number is the solver's.
 */
export default function DecisionContext({
  scenario,
  solved,
}: {
  scenario: Scenario;
  solved: SolvedState;
}) {
  return (
    <section aria-labelledby="decision-context-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2
          id="decision-context-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          CURRENT BASELINE DEFICIT
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Do-Nothing Consequence
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        <div className="bg-orbit-panel p-5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Disruption Scenario
          </dt>
          <dd className="mt-1 font-mono text-xl font-medium tracking-tight text-orbit-ink">
            {scenario.durationDays}-Day Hormuz Closure
          </dd>
          <p className="mt-1 text-[10px] text-orbit-ink-dim">Zero corridor throughput</p>
        </div>

        <div className="bg-orbit-panel p-5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Unmitigated First Breach
          </dt>
          <dd className="mt-1 font-mono text-3xl font-light tracking-tight text-orbit-red tabular-nums">
            {solved.daysToFirstBreach !== null
              ? `Day ${Math.round(solved.daysToFirstBreach)}`
              : 'No breach in horizon'}
          </dd>
          <p className="mt-1 text-[10px] text-orbit-red/80 font-mono uppercase">Tank minimum breach</p>
        </div>

        <div className="bg-orbit-panel p-5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Binding Bottleneck
          </dt>
          <dd className="mt-1 font-mono text-sm font-semibold uppercase tracking-[0.06em] text-orbit-ink">
            {solved.bindingConstraint}
          </dd>
          <p className="mt-1 text-[10px] text-orbit-ink-dim">Exhausts working stock first</p>
        </div>
      </dl>
    </section>
  );
}
