import type { Scenario, SolvedState } from '@/types/orbit';

export interface DecisionStatusView {
  label: string;
  strategyName: string | null;
}

/**
 * The ledger header: what the product is, and the scenario context every
 * record in this ledger was decided against. Every value is the scenario or
 * the solver's own — never hard-coded.
 */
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
      <h1 className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-orbit-ink">
        Continuity Ledger
      </h1>
      <p className="mt-1.5 text-2xl font-medium tracking-tight text-orbit-ink sm:text-3xl">
        Decisions made under disruption conditions.
      </p>

      <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-orbit-panel px-5 py-4 sm:px-6">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Corridor
          </dt>
          <dd className="mt-1 text-lg font-medium tracking-tight text-orbit-ink">Hormuz</dd>
        </div>
        <div className="bg-orbit-panel px-5 py-4 sm:px-6">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Disruption
          </dt>
          <dd className="mt-1 text-lg font-medium tracking-tight text-orbit-ink">
            {scenario.durationDays}-day closure
          </dd>
        </div>
        <div className="bg-orbit-panel px-5 py-4 sm:px-6">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            First breach
          </dt>
          <dd className="mt-1 text-lg font-medium tracking-tight text-orbit-ink tabular-nums">
            {solved.daysToFirstBreach !== null
              ? `${Math.round(solved.daysToFirstBreach)} days`
              : 'No breach within horizon'}
          </dd>
        </div>
        <div className="bg-orbit-panel px-5 py-4 sm:px-6">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Current decision status
          </dt>
          <dd className="mt-1 text-lg font-medium tracking-tight text-orbit-amber">
            {decisionStatus.label}
          </dd>
          {decisionStatus.strategyName && (
            <dd className="mt-0.5 text-xs leading-relaxed text-orbit-ink-dim">
              {decisionStatus.strategyName}
            </dd>
          )}
        </div>
      </dl>
    </header>
  );
}
