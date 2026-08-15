import type { Scenario } from '@/types/orbit';

export interface ScenarioSweepPoint {
  scenario: Scenario;
  daysToFirstBreach: number | null;
}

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

  return (
    <div role="note" className="border-l-2 border-orbit-amber bg-orbit-panel px-4 py-3 sm:px-5 sm:py-4">
      <p className="text-[11px] text-orbit-amber">
        Physical threshold crossed
      </p>
      <p className="mt-1.5 max-w-xl text-sm text-orbit-ink-dim">
        First breach lands on day {Math.round(crossing.daysToFirstBreach)} regardless of how long the
        closure runs. A longer closure does not move that date earlier — it deepens the shortage
        and cost that follow it.
      </p>
    </div>
  );
}
