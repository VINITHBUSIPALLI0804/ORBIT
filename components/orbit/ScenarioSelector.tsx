import type { Scenario } from '@/types/orbit';

const STATEMENTS: Record<string, string> = {
  'sc-30': 'Modeling a 30-day Hormuz disruption — short shock, within initial buffer window.',
  'sc-60': 'Modeling a sustained 60-day Hormuz disruption — inventory buffers deplete; first breach triggered.',
  'sc-90': 'Modeling a sustained 90-day Hormuz disruption — standard baseline operational stress case.',
  'sc-180': 'Modeling an extended 180-day Hormuz disruption — deep systemic deficit across the network.',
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
    <section aria-labelledby="scenario-hero-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="scenario-hero-heading"
          className="text-xl sm:text-2xl font-medium tracking-tight text-orbit-ink"
        >
          Disruption Duration Envelope
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Select Horizon
        </span>
      </div>

      <div className="space-y-2">
        <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-orbit-ink-faint">
          CORRIDOR CLOSURE PERIOD
        </span>
        <div
          role="radiogroup"
          aria-label="Hormuz disruption duration"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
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
                  'border px-4 py-3.5 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.1em] rounded-xs cursor-pointer',
                  'transition-all duration-150',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber',
                  active
                    ? 'border-orbit-amber bg-orbit-amber text-orbit-bg shadow-sm'
                    : 'border-orbit-border bg-orbit-bg text-orbit-ink-dim hover:border-orbit-border-strong hover:text-orbit-ink',
                ].join(' ')}
              >
                {s.durationDays} DAYS
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-2 text-xs sm:text-sm text-orbit-ink-dim font-mono">
        {STATEMENTS[selected.id] ?? selected.label}
      </p>
    </section>
  );
}
