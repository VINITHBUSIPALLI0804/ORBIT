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
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" aria-hidden="true" />
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint">
          ACCOUNTABILITY & AUDIT TRAIL · STAGE 05
        </p>
      </div>
          <h1 className="mt-1 font-display text-3xl tracking-tight text-orbit-ink sm:text-4xl lg:text-5xl">
            What did we decide?
          </h1>
      <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim max-w-3xl">
        Official record of authorized continuity responses, frozen physical assumptions,
        projected failure dates, and recorded executive rationale.
      </p>

      <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-orbit-panel p-4 sm:p-5">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Corridor Closure
          </dt>
          <dd className="mt-1 font-mono text-base font-semibold uppercase text-orbit-red">
            Hormuz (Disrupted)
          </dd>
        </div>
        <div className="bg-orbit-panel p-4 sm:p-5">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Disruption Horizon
          </dt>
          <dd className="mt-1 font-mono text-base font-semibold text-orbit-ink">
            {scenario.durationDays} Days
          </dd>
        </div>
        <div className="bg-orbit-panel p-4 sm:p-5">
          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Baseline First Breach
          </dt>
          <dd className="mt-1 font-mono text-base font-semibold tabular-nums text-orbit-ink">
            {solved.daysToFirstBreach !== null
              ? `Day ${Math.round(solved.daysToFirstBreach)}`
              : 'No breach in horizon'}
          </dd>
        </div>
        <div className="bg-orbit-panel-raised p-4 sm:p-5 border-t-2 border-t-orbit-amber">
          <dt className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-orbit-amber">
            Current Decision State
          </dt>
          <dd className="mt-1 font-mono text-base font-semibold tracking-tight text-orbit-amber truncate">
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
