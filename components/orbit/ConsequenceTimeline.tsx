export interface TimelineStage {
  label: string;
  detail: string;
}

/**
 * Physical cascade timeline:
 * Hormuz Disruption → Arrivals Delay → Transit Gap → Inventory Bridge → First Breach → Volume Shortfall.
 */
export default function ConsequenceTimeline({ stages }: { stages: TimelineStage[] }) {
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:gap-3">
      {stages.map((stage, i) => (
        <li
          key={stage.label}
          className="border border-orbit-border bg-orbit-panel p-4 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold text-orbit-amber bg-orbit-amber/10 border border-orbit-amber/30 px-1.5 py-0.5 rounded-xs">
                0{i + 1}
              </span>
              {i < stages.length - 1 && (
                <span className="hidden font-mono text-xs text-orbit-ink-faint lg:inline" aria-hidden="true">
                  →
                </span>
              )}
            </div>
            <h4 className="mt-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-orbit-ink">
              {stage.label}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-orbit-ink-dim">
              {stage.detail}
            </p>
          </div>
          <div className="mt-4 h-[2px] w-full bg-orbit-border" aria-hidden="true" />
        </li>
      ))}
    </ol>
  );
}
