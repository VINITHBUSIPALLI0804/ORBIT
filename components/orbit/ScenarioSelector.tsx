import type { Scenario } from '@/types/orbit';

/**
 * Narrative copy per duration preset. Descriptive text, not a solved number —
 * same category as a StrategyTemplate's authored `reasoning`/`tradeOff`.
 */
const STATEMENTS: Record<string, string> = {
  'sc-30': 'Modeling a 30-day Hormuz disruption — the shortest stress case in this model.',
  'sc-60': 'Modeling a sustained 60-day Hormuz disruption across the current import network.',
  'sc-90': 'Modeling a sustained 90-day Hormuz disruption across the current import network.',
  'sc-180': 'Modeling an extended 180-day Hormuz disruption — the longest stress case in this model.',
};

export default function ScenarioSelector({
  scenarios,
  selectedId,
  onSelect,
}: {
  scenarios: Scenario[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const selected = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];

  return (
    <section aria-labelledby="scenario-hero-heading" className="space-y-5">
      <h2
        id="scenario-hero-heading"
        className="max-w-2xl text-2xl font-medium leading-tight tracking-tight text-orbit-ink sm:text-3xl"
      >
        How long can the network absorb the disruption?
      </h2>

      <div className="space-y-2.5">
        <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
          Hormuz unavailable for
        </span>
        <div
          role="radiogroup"
          aria-label="Hormuz disruption duration"
          className="grid grid-cols-2 gap-2 sm:inline-grid sm:grid-cols-4"
        >
          {scenarios.map((s) => {
            const active = s.id === selectedId;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelect(s.id)}
                className={[
                  'border px-5 py-3 font-mono text-sm font-medium uppercase tracking-[0.08em]',
                  'transition-colors duration-150',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber',
                  active
                    ? 'border-orbit-amber bg-orbit-amber text-orbit-bg'
                    : 'border-orbit-border bg-transparent text-orbit-ink-dim hover:border-orbit-border-strong hover:text-orbit-ink',
                ].join(' ')}
              >
                {s.durationDays} days
              </button>
            );
          })}
        </div>
      </div>

      <p className="max-w-xl text-sm text-orbit-ink-dim">{STATEMENTS[selected.id] ?? selected.label}</p>
    </section>
  );
}
