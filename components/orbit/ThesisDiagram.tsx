type Tone = 'neutral' | 'amber' | 'red';

interface Stage {
  num: string;
  label: string;
  detail: string;
  tone: Tone;
}

const STAGES: Stage[] = [
  { num: '01', label: 'Disrupted Flow', detail: 'Hormuz corridor closes at Day 0', tone: 'neutral' },
  { num: '02', label: 'Arrivals Dry Up', detail: 'Passage in transit lands; lane runs dry', tone: 'neutral' },
  { num: '03', label: 'Transit Gap', detail: 'Alternative supplies take longer to reach port', tone: 'amber' },
  { num: '04', label: 'Inventory Bridge', detail: 'Refinery working stock buffers the wait', tone: 'neutral' },
  { num: '05', label: 'First Breach', detail: 'Tanks cross minimum sustainable threshold', tone: 'red' },
  { num: '06', label: 'Decision', detail: 'Operator amends, re-solves and approves plan', tone: 'amber' },
];

const TONE_CLASSES: Record<Tone, { badge: string; text: string; line: string }> = {
  neutral: {
    badge: 'border-orbit-border-strong text-orbit-ink-dim bg-orbit-panel',
    text: 'text-orbit-ink',
    line: 'bg-orbit-border-strong',
  },
  amber: {
    badge: 'border-orbit-amber text-orbit-amber bg-orbit-amber/10',
    text: 'text-orbit-amber',
    line: 'bg-orbit-amber',
  },
  red: {
    badge: 'border-orbit-red text-orbit-red bg-orbit-red/10',
    text: 'text-orbit-red',
    line: 'bg-orbit-red',
  },
};

/**
 * The core thesis as an operational sequence:
 * Disrupted Flow → Arrivals Dry Up → Transit Gap → Inventory Bridge → First Breach → Decision.
 */
export default function ThesisDiagram() {
  return (
    <section aria-labelledby="thesis-diagram-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="thesis-diagram-heading"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          PHYSICAL CHAIN REACTION
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          How a closure becomes a decision
        </span>
      </div>

      <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:gap-3">
        {STAGES.map((stage, i) => {
          const tone = TONE_CLASSES[stage.tone];
          return (
            <li
              key={stage.label}
              className="relative flex flex-col justify-between border border-orbit-border bg-orbit-panel p-4 transition-colors hover:border-orbit-border-strong"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] font-semibold tracking-[0.14em] px-1.5 py-0.5 rounded-xs border ${tone.badge}`}
                  >
                    {stage.num}
                  </span>
                  {i < STAGES.length - 1 && (
                    <span className="hidden font-mono text-xs text-orbit-ink-faint lg:inline" aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
                <h3 className={`mt-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] ${tone.text}`}>
                  {stage.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-orbit-ink-dim">
                  {stage.detail}
                </p>
              </div>

              <div className={`mt-4 h-[2px] w-full ${tone.line} opacity-40`} aria-hidden="true" />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
