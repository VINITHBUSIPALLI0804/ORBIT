import type { Action, ActionResult } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

/**
 * The exact action set of a plan, as frozen in a decision record. Each action
 * shows its admissibility verdict from the solver at decision time — a blocked
 * action is shown blocked, never silently restated as a success.
 */
export default function ActionList({
  actions,
  actionResults,
}: {
  actions: Action[];
  actionResults: ActionResult[];
}) {
  return (
    <ul className="divide-y divide-orbit-border border border-orbit-border">
      {actions.map((action, idx) => {
        const result = actionResults.find((r) => r.action.id === action.id);
        const admissible = result ? result.admissible : true;
        const volume =
          action.volumeKbbl > 0
            ? `${action.volumeKbbl.toLocaleString('en-US')} kbbl`
            : action.demandReductionKbd
              ? `${action.demandReductionKbd} kbd demand relief`
              : '—';

        return (
          <li key={action.id} className="bg-orbit-panel px-4 py-3.5 sm:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm leading-snug text-orbit-ink">{action.description}</p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                  {idx + 1} · {action.type} · {volume} · {formatUsdM(action.costUsd)} ·{' '}
                  {action.leadTimeDays} days lead · {action.isReversible ? 'reversible' : 'irreversible'}
                </p>
              </div>
              <span
                className={`shrink-0 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                  admissible
                    ? 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green'
                    : 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red'
                }`}
              >
                {admissible ? 'Admissible' : 'Blocked'}
              </span>
            </div>
            {result && !result.admissible && result.blockedReason && (
              <p className="mt-2 text-xs leading-relaxed text-orbit-red">{result.blockedReason}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
