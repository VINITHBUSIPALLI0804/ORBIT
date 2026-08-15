import type { Action, ActionResult } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

const TYPE_LABELS: Record<Action['type'], string> = {
  reroute: 'Reroute cargo',
  substitute: 'Substitute supply',
  releaseInventory: 'Release inventory',
  deferCargo: 'Defer cargo',
  prioritiseDemand: 'Prioritise demand',
  charter: 'Charter tonnage',
};

/**
 * One action from the plan. Volume, cost, lead time and reversibility come
 * straight from the Action; admissibility comes from the solver's own
 * ActionResult, and a blocked action shows that reason verbatim.
 */
export default function ActionRow({
  number,
  action,
  result,
  editable,
  onRemove,
}: {
  number: number;
  action: Action;
  result: ActionResult | undefined;
  editable: boolean;
  onRemove: (id: string) => void;
}) {
  const blocked = result !== undefined && !result.admissible;
  const volume =
    action.demandReductionKbd !== undefined
      ? `${action.demandReductionKbd} kbd relief`
      : `${action.volumeKbbl.toLocaleString()} kbbl`;

  return (
    <li className="border-b border-orbit-border py-4 first:border-t">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 gap-4">
          <span className="w-6 shrink-0 pt-0.5 font-mono text-orbit-amber">
            {String(number).padStart(2, '0')}
          </span>
          <div className="min-w-0">
            <p className="text-sm leading-relaxed text-orbit-ink">{action.description}</p>
            <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
              <span>{TYPE_LABELS[action.type]}</span>
              <span>{volume}</span>
              <span>{formatUsdM(action.costUsd)}</span>
              <span>lead {action.leadTimeDays}d</span>
              <span>{action.isReversible ? 'Reversible' : 'Irreversible'}</span>
            </p>
            {blocked && (
              <p className="mt-2 border-l-2 border-orbit-red pl-3 text-xs leading-relaxed text-orbit-red">
                <span className="font-mono uppercase tracking-[0.1em]">Blocked</span>
                {result.blockedReason ? ` — ${result.blockedReason}` : ''}
              </p>
            )}
          </div>
        </div>

        {editable && (
          <button
            type="button"
            onClick={() => onRemove(action.id)}
            className="self-start border border-orbit-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-dim hover:border-orbit-red hover:text-orbit-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            Remove
          </button>
        )}
      </div>
    </li>
  );
}
