import type { Action } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

/**
 * One side of the before/after comparison, derived from the solver. The
 * amended side comes from AmendedPlanResult; the original side from the
 * Recommendation and evaluateStrategy() on its own actions — so both are on
 * the same basis.
 */
export interface ComparisonValues {
  dtfb: number | null;
  coveragePct: number;
  shortfallKbd: number;
  costUsd: number;
  daysGained: number;
}

const dtfbLabel = (d: number | null) =>
  d === null ? 'no breach in horizon' : `day ${Math.round(d)}`;

const signedDays = (d: number) => (d > 0 ? `+${d}` : `${d}`);

/**
 * The most important UI element: original response against the amended plan,
 * with the material trade-off interpreted from the actual difference rather
 * than authored. Values render as-is; only the interpretation is assembled
 * here, from the removed actions and the solver's numbers.
 */
export default function DecisionComparison({
  original,
  amended,
  removed,
}: {
  original: ComparisonValues;
  amended: ComparisonValues;
  removed: Action[];
}) {
  const daysDelta = amended.daysGained - original.daysGained;
  const costDeltaUsd = amended.costUsd - original.costUsd;
  const preserved = removed[0]?.description;

  const rows: Array<{ label: string; original: string; amended: string }> = [
    { label: 'First breach', original: dtfbLabel(original.dtfb), amended: dtfbLabel(amended.dtfb) },
    {
      label: 'Coverage',
      original: `${original.coveragePct.toFixed(1)}%`,
      amended: `${amended.coveragePct.toFixed(1)}%`,
    },
    {
      label: 'Shortfall',
      original: `${original.shortfallKbd.toFixed(1)} kbd`,
      amended: `${amended.shortfallKbd.toFixed(1)} kbd`,
    },
    { label: 'Cost', original: formatUsdM(original.costUsd), amended: formatUsdM(amended.costUsd) },
    {
      label: 'Days gained',
      original: signedDays(original.daysGained),
      amended: signedDays(amended.daysGained),
    },
  ];

  const tradeOff: string[] = [];
  if (preserved) tradeOff.push(`Preserved: ${preserved}`);
  if (daysDelta < 0) {
    const lost = Math.abs(daysDelta);
    tradeOff.push(`lost ${lost} ${lost === 1 ? 'day' : 'days'} of continuity`);
  } else if (daysDelta === 0) {
    tradeOff.push('continuity unchanged');
  } else {
    tradeOff.push(`gained ${daysDelta} days of continuity`);
  }
  if (costDeltaUsd < 0) tradeOff.push(`reduced cost by ${formatUsdM(Math.abs(costDeltaUsd))}`);

  return (
    <section aria-labelledby="comparison-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="comparison-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Consequence of the amendment
      </h2>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[420px] border-y border-orbit-border text-sm">
          <thead>
            <tr className="border-b border-orbit-border font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              <th scope="col" className="px-4 py-2.5 font-normal">
                Original response
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-normal">
                Amended plan
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-orbit-border last:border-b-0">
                <td className="px-4 py-2.5 text-orbit-ink-dim">{r.label}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums text-orbit-ink">
                  {r.original}
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums text-orbit-amber">
                  {r.amended}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tradeOff.length > 0 && (
        <div role="note" className="mt-4 border-l-2 border-orbit-amber bg-orbit-panel px-4 py-3 sm:px-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
            The trade-off
          </p>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
            {tradeOff.map((part, i) => (
              <span key={i}>
                {part}
                {i < tradeOff.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </p>
        </div>
      )}
    </section>
  );
}
