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

export default function ActionList({
  actions,
  actionResults,
}: {
  actions: Action[];
  actionResults?: ActionResult[];
}) {
  return (
    <ol className="border border-orbit-border divide-y divide-orbit-border bg-orbit-panel">
      {actions.map((action, i) => {
        const result = actionResults?.find((r) => r.action.id === action.id);
        const blocked = result !== undefined && !result.admissible;
        const volume =
          action.demandReductionKbd !== undefined
            ? `${action.demandReductionKbd} kbd Relief`
            : `${action.volumeKbbl.toLocaleString()} kbbl`;

        return (
          <li key={action.id} className="p-4 transition-colors hover:bg-orbit-panel-raised/50">
            <div className="flex items-start gap-4">
              <span className="shrink-0 font-mono text-xs font-semibold text-orbit-amber pt-0.5">
                {String(i + 1).padStart(2, '0')}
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
                  <p className="mt-2 text-xs font-mono text-orbit-red">
                    {result.blockedReason}
                  </p>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
