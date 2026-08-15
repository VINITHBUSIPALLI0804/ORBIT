export interface TimelineStage {
  label: string;
  detail: string;
}

/**
 * Hormuz disruption -> arrivals delay -> transit gap -> inventory bridge ->
 * first breach -> shortfall. Horizontal ruler on desktop, numbered vertical
 * list on mobile. Every `detail` string is built by the caller from
 * `SolvedState`, not authored here.
 */
export default function ConsequenceTimeline({ stages }: { stages: TimelineStage[] }) {
  return (
    <ol className="flex flex-col lg:flex-row lg:items-stretch lg:gap-4">
      {stages.map((stage, i) => (
        <li key={stage.label} className="flex flex-1 gap-3 lg:flex-col lg:gap-2">
          <div className="flex flex-col items-center lg:hidden">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-orbit-border font-mono text-[10px] text-orbit-ink-dim">
              {i + 1}
            </span>
            {i < stages.length - 1 && <span className="mt-1 w-px flex-1 bg-orbit-border" aria-hidden="true" />}
          </div>
          <div className="hidden border-t-2 border-orbit-border pt-3 lg:block" aria-hidden="true" />
          <div className="pb-6 lg:pb-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              {stage.label}
            </div>
            <div className="mt-1 text-sm text-orbit-ink">{stage.detail}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
