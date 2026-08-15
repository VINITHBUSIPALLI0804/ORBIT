import type { Action, ActionResult } from '@/types/orbit';
import ActionRow from '@/components/orbit/ActionRow';

/**
 * The action plan as a ruled list. In amend mode every row gains a Remove
 * control and the header reports the running amended-plan state.
 */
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
    <section aria-labelledby="action-plan-heading" className="border-t border-orbit-border pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="action-plan-heading"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          Action plan
        </h2>
        {editable && (
          <p
            className={`font-mono text-[11px] uppercase tracking-[0.12em] ${
              removedCount > 0 ? 'text-orbit-amber' : 'text-orbit-ink-faint'
            }`}
          >
            {removedCount > 0
              ? `Amended plan · ${actions.length} actions · ${removedCount} removed`
              : 'Amend plan — remove an action'}
          </p>
        )}
      </div>

      <ol className="mt-3">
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
