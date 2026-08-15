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
          className="text-sm font-semibold text-orbit-ink-faint"
        >
          Action plan ({actions.length} actions)
        </h2>
        {editable && (
          <p
            className={`text-[10px] font-semibold ${
              removedCount > 0 ? 'text-orbit-amber' : 'text-orbit-ink-dim'
            }`}
          >
            {removedCount > 0
              ? `Amended plan: ${actions.length} active, ${removedCount} removed`
              : 'Select actions to remove'}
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
