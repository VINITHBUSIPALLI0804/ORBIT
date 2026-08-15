type Tone = 'neutral' | 'amber' | 'red';

const STAGES: Array<{ label: string; detail: string; tone: Tone }> = [
  { label: 'Disrupted flow', detail: 'Corridor closes at day 0', tone: 'neutral' },
  { label: 'Arrivals dry up', detail: 'Cargoes at sea land; the lane then goes dry', tone: 'neutral' },
  { label: 'Transit gap', detail: 'Replacement arrives slower than what it replaces', tone: 'amber' },
  { label: 'Inventory bridge', detail: 'Working stock holds the plant up', tone: 'neutral' },
  { label: 'First breach', detail: 'Run crosses its minimum threshold', tone: 'red' },
  { label: 'Human decision', detail: 'Amend · re-solve · approve or reject', tone: 'neutral' },
];

const LABEL_CLASS: Record<Tone, string> = {
  neutral: 'text-orbit-ink',
  amber: 'text-orbit-amber',
  red: 'text-orbit-red',
};

/**
 * The core thesis as an operational sequence, not a map: disrupted flow →
 * arrivals dry up → transit gap → inventory bridge → first breach → human
 * decision. Horizontal on desktop, numbered vertical on mobile.
 */
export default function ThesisDiagram() {
  return (
    <section aria-labelledby="thesis-diagram-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="thesis-diagram-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        How a closure becomes a decision
      </h2>

      <ol className="mt-6 flex flex-col lg:flex-row lg:items-stretch lg:gap-4">
        {STAGES.map((stage, i) => (
          <li key={stage.label} className="flex flex-1 gap-3 lg:flex-col lg:gap-2">
            <div className="flex flex-col items-center lg:hidden">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-orbit-border font-mono text-[10px] ${
                  stage.tone === 'red'
                    ? 'border-orbit-red text-orbit-red'
                    : stage.tone === 'amber'
                      ? 'border-orbit-amber text-orbit-amber'
                      : 'text-orbit-ink-dim'
                }`}
              >
                {i + 1}
              </span>
              {i < STAGES.length - 1 && (
                <span className="mt-1 w-px flex-1 bg-orbit-border" aria-hidden="true" />
              )}
            </div>
            <div className="hidden border-t-2 border-orbit-border pt-3 lg:block" aria-hidden="true" />
            <div className="pb-6 lg:pb-0">
              <div className={`font-mono text-[10px] uppercase tracking-[0.12em] ${LABEL_CLASS[stage.tone]}`}>
                {stage.label}
              </div>
              <div className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{stage.detail}</div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
