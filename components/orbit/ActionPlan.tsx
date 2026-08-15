import type { Action, ActionResult } from '@/types/orbit';
import ActionRow from '@/components/orbit/ActionRow';

export default function ActionPlan({
  actions,
  actionResults,
  editable,
  removedCount,
  onRemove,
}: {
  actions: Action[];
  actionResults: ActionResult[];
  editable: boolean;
  removedCount: number;
  onRemove: (id: string) => void;
}) {
  return (
    <section aria-labelledby="action-plan-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border pb-3">
        <h2
          id="action-plan-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          AUTHORIZED ACTION PLAN ({actions.length} ACTIONS)
        </h2>
        {editable && (
          <p
            className={`font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
              removedCount > 0 ? 'text-orbit-amber' : 'text-orbit-ink-dim'
            }`}
          >
            {removedCount > 0
              ? `AMENDED PLAN · ${actions.length} ACTIVE · ${removedCount} REMOVED`
              : 'AMEND MODE ACTIVE — SELECT ACTIONS TO REMOVE'}
          </p>
        )}
      </div>

      <ol className="mt-4 border border-orbit-border divide-y divide-orbit-border bg-orbit-panel">
        {actions.map((action, i) => (
          <ActionRow
            key={action.id}
            number={i + 1}
            action={action}
            result={actionResults.find((r) => r.action.id === action.id)}
            editable={editable}
            onRemove={onRemove}
          />
        ))}
      </ol>
    </section>
  );
}
