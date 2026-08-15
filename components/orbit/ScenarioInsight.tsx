import type { Scenario } from '@/types/orbit';

export interface ScenarioSweepPoint {
  scenario: Scenario;
  daysToFirstBreach: number | null;
}

/**
 * The systems-thinking moment, kept executive-short: once the network's
 * physical threshold is crossed, a longer closure does not move the first
 * breach earlier. The specific coverage/cost consequences of that are
 * already visible in the metrics just below, so this callout states the
 * insight once rather than repeating numbers the reader can already see.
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

  return (
    <div role="note" className="border-l-2 border-orbit-amber bg-orbit-panel px-4 py-3 sm:px-5 sm:py-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
        Physical threshold crossed
      </p>
      <p className="mt-1.5 max-w-xl text-sm text-orbit-ink-dim">
        First breach lands on day {Math.round(crossing.daysToFirstBreach)} regardless of how long the
        closure runs. A longer closure doesn&apos;t move that date earlier — it deepens the shortage
        and cost that follow it.
      </p>
    </div>
  );
}
