import type { Scenario, SolvedState } from '@/types/orbit';

export interface DecisionStatusView {
  label: string;
  strategyName: string | null;
}

export default function LedgerHeader({
  scenario,
  solved,
  decisionStatus,
}: {
  scenario: Scenario;
  solved: SolvedState;
  decisionStatus: DecisionStatusView;
}) {
  return (
    <header className="border-b border-orbit-border pb-6">
      <h1 className="font-display text-3xl tracking-tight text-orbit-ink sm:text-4xl lg:text-5xl">
        Decision ledger
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-3xl">
        Official record of authorized continuity responses, frozen physical assumptions,
        projected failure dates, and recorded rationale.
      </p>

      <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-orbit-panel p-4 sm:p-5">
          <dt className="text-[9px] text-orbit-ink-faint">
            Corridor closure
          </dt>
          <dd className="mt-1 text-base font-semibold text-orbit-red">
            Hormuz (disrupted)
          </dd>
        </div>
        <div className="bg-orbit-panel p-4 sm:p-5">
          <dt className="text-[9px] text-orbit-ink-faint">
            Disruption horizon
          </dt>
          <dd className="mt-1 text-base font-semibold text-orbit-ink">
            {scenario.durationDays} days
          </dd>
        </div>
        <div className="bg-orbit-panel p-4 sm:p-5">
          <dt className="text-[9px] text-orbit-ink-faint">
            Baseline first breach
          </dt>
          <dd className="mt-1 text-base font-semibold tabular-nums text-orbit-ink">
            {solved.daysToFirstBreach !== null
              ? `Day ${Math.round(solved.daysToFirstBreach)}`
              : 'No breach in horizon'}
          </dd>
        </div>
        <div className="bg-orbit-panel-raised p-4 sm:p-5 border-t-2 border-t-orbit-amber">
          <dt className="text-[9px] font-semibold text-orbit-amber">
            Current decision
          </dt>
          <dd className="mt-1 text-base font-semibold tracking-tight text-orbit-amber truncate">
            {decisionStatus.label}
          </dd>
          {decisionStatus.strategyName && (
            <dd className="mt-0.5 text-xs text-orbit-ink-dim truncate">
              {decisionStatus.strategyName}
            </dd>
          )}
        </div>
      </dl>
    </header>
  );
}
