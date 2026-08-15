import type { Scenario, SolvedState } from '@/types/orbit';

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
          className="text-sm font-semibold text-orbit-ink-faint"
        >
          What happens if we do nothing?
        </h2>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        <div className="bg-orbit-panel p-5">
          <dt className="text-[10px] text-orbit-ink-faint">
            Disruption scenario
          </dt>
          <dd className="mt-1 text-xl font-medium tracking-tight text-orbit-ink">
            {scenario.durationDays}-day Hormuz closure
          </dd>
          <p className="mt-1 text-[10px] text-orbit-ink-dim">Zero corridor throughput</p>
        </div>

        <div className="bg-orbit-panel p-5">
          <dt className="text-[10px] text-orbit-ink-faint">
            Unmitigated first breach
          </dt>
          <dd className="mt-1 text-3xl font-light tracking-tight text-orbit-red tabular-nums">
            {solved.daysToFirstBreach !== null
              ? `Day ${Math.round(solved.daysToFirstBreach)}`
              : 'No breach in horizon'}
          </dd>
          <p className="mt-1 text-[10px] text-orbit-red/80">Minimum operating threshold crossed</p>
        </div>

        <div className="bg-orbit-panel p-5">
          <dt className="text-[10px] text-orbit-ink-faint">
            Binding constraint
          </dt>
          <dd className="mt-1 text-sm font-semibold text-orbit-ink">
            {solved.bindingConstraint}
          </dd>
          <p className="mt-1 text-[10px] text-orbit-ink-dim">Exhausts working stock first</p>
        </div>
      </dl>
    </section>
  );
}
