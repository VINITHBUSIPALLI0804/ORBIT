import type { Scenario } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

export interface ScenarioSweepPoint {
  scenario: Scenario;
  daysToFirstBreach: number | null;
  supplyCoveragePct: number;
  incrementalCostUsd: number;
}

/**
 * The systems-thinking moment: once the network's physical threshold is
 * crossed, a longer closure does not move the first breach earlier — it only
 * deepens the shortage and cost after it. Shown only once the currently
 * selected duration has actually reached that threshold, using the same
 * sweep of the four authored scenarios the solver produces.
 */
export default function ScenarioInsight({
  sweep,
  selectedScenarioId,
}: {
  sweep: ScenarioSweepPoint[];
  selectedScenarioId: string;
}) {
  const sorted = [...sweep].sort((a, b) => a.scenario.durationDays - b.scenario.durationDays);
  const crossing = sorted.find((p) => p.daysToFirstBreach !== null);
  const selected = sorted.find((p) => p.scenario.id === selectedScenarioId);

  if (!crossing || crossing.daysToFirstBreach === null) return null;
  if (!selected || selected.daysToFirstBreach === null) return null;
  if (selected.scenario.durationDays < crossing.scenario.durationDays) return null;

  const longerBreached = sorted.filter(
    (p) => p.scenario.durationDays > crossing.scenario.durationDays && p.daysToFirstBreach !== null,
  );
  const worst = longerBreached[longerBreached.length - 1];

  return (
    <div role="note" className="border-l-2 border-orbit-amber bg-orbit-panel px-4 py-3 sm:px-5 sm:py-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
        The network crosses its physical resilience threshold
      </p>
      <p className="mt-1.5 max-w-2xl text-sm text-orbit-ink-dim">
        A {crossing.scenario.durationDays}-day disruption creates a first breach on day{' '}
        {Math.round(crossing.daysToFirstBreach)}. Extending the disruption does not move the first breach
        earlier
        {worst ? (
          <>
            {' '}
            — by {worst.scenario.durationDays} days, coverage falls to {worst.supplyCoveragePct.toFixed(1)}%
            and incremental cost rises to {formatUsdM(worst.incrementalCostUsd)}
          </>
        ) : null}
        . It increases the shortage and economic damage after the breach.
      </p>
    </div>
  );
}
