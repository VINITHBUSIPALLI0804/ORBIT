import type { Action, ActionResult } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

const TYPE_LABELS: Record<Action['type'], string> = {
  reroute: 'Reroute Cargo',
  substitute: 'Substitute Supply',
  releaseInventory: 'Release Storage',
  deferCargo: 'Defer Cargo',
  prioritiseDemand: 'Prioritise Demand',
  charter: 'Charter Tonnage',
};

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
      ? `${action.demandReductionKbd} kbd Relief`
      : `${action.volumeKbbl.toLocaleString()} kbbl`;

  return (
    <li className="p-4 sm:p-5 transition-colors hover:bg-orbit-panel-raised/50">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 gap-4 flex-1">
          <span className="shrink-0 font-mono text-sm font-semibold text-orbit-amber pt-0.5">
            {String(number).padStart(2, '0')}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-medium leading-relaxed text-orbit-ink">
              {action.description}
            </p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <span className="text-orbit-ink-dim">{TYPE_LABELS[action.type]}</span>
              <span>·</span>
              <span className="text-orbit-ink font-semibold">{volume}</span>
              <span>·</span>
              <span>{formatUsdM(action.costUsd)}</span>
              <span>·</span>
              <span>Lead {action.leadTimeDays}d</span>
              <span>·</span>
              <span>{action.isReversible ? 'Reversible' : 'Irreversible'}</span>
            </div>

            {blocked && (
              <div className="mt-2.5 border-l-2 border-orbit-red pl-3 py-0.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-red font-semibold">
                  SLATE INCOMPATIBILITY DETECTED
                </p>
                <p className="text-xs text-orbit-red/90 leading-relaxed">
                  {result.blockedReason}
                </p>
              </div>
            )}
          </div>
        </div>

        {editable && (
          <button
            type="button"
            onClick={() => onRemove(action.id)}
            className="shrink-0 border border-orbit-border-strong px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-dim hover:border-orbit-red hover:bg-orbit-red/10 hover:text-orbit-red transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-red cursor-pointer"
          >
            Remove Action
          </button>
        )}
      </div>
    </li>
  );
}
