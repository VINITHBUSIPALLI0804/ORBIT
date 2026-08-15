import type { Action } from '@/types/orbit';
import { formatUsdM } from '@/components/orbit/format';

export interface ComparisonValues {
  dtfb: number | null;
  coveragePct: number;
  shortfallKbd: number;
  costUsd: number;
  daysGained: number;
}

const dtfbLabel = (d: number | null) =>
  d === null ? 'No breach in horizon' : `Day ${Math.round(d)}`;

const signedDays = (d: number) => (d > 0 ? `+${d} days` : `${d} days`);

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

  const rows: Array<{
    label: string;
    original: string;
    amended: string;
    delta?: string;
    highlight?: boolean;
  }> = [
    {
      label: 'Projected first breach',
      original: dtfbLabel(original.dtfb),
      amended: dtfbLabel(amended.dtfb),
      highlight: true,
    },
    {
      label: 'Continuity extension',
      original: signedDays(original.daysGained),
      amended: signedDays(amended.daysGained),
      delta: daysDelta === 0 ? '0' : daysDelta > 0 ? `+${daysDelta}d` : `${daysDelta}d`,
      highlight: true,
    },
    {
      label: 'Supply coverage',
      original: `${original.coveragePct.toFixed(1)}%`,
      amended: `${amended.coveragePct.toFixed(1)}%`,
      delta: `${(amended.coveragePct - original.coveragePct).toFixed(1)} pp`,
    },
    {
      label: 'Volume shortfall',
      original: `${original.shortfallKbd.toFixed(1)} kbd`,
      amended: `${amended.shortfallKbd.toFixed(1)} kbd`,
    },
    {
      label: 'Incremental cost',
      original: formatUsdM(original.costUsd),
      amended: formatUsdM(amended.costUsd),
      delta: formatUsdM(costDeltaUsd),
    },
  ];

  const tradeOff: string[] = [];
  if (preserved) tradeOff.push(`Removed: "${preserved}"`);
  if (daysDelta < 0) {
    const lost = Math.abs(daysDelta);
    tradeOff.push(`Forfeits ${lost} ${lost === 1 ? 'day' : 'days'} of physical continuity`);
  } else if (daysDelta === 0) {
    tradeOff.push('Continuity holds unchanged');
  } else {
    tradeOff.push(`Gains ${daysDelta} additional days of continuity`);
  }
  if (costDeltaUsd < 0) tradeOff.push(`Reduces programme spend by ${formatUsdM(Math.abs(costDeltaUsd))}`);

  return (
    <section
      aria-labelledby="comparison-heading"
      className="border border-orbit-border bg-orbit-panel orbit-animate-fade-up"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border px-5 py-4 sm:px-6">
        <h2
          id="comparison-heading"
          className="text-sm font-semibold text-orbit-amber"
        >
          Consequence of your amendment
        </h2>
        <span className="text-[10px] text-orbit-ink-faint">
          Original vs amended
        </span>
      </div>

      {/* Visual delta strip */}
      <div className="grid grid-cols-2 gap-px border-b border-orbit-border bg-orbit-border sm:grid-cols-4">
        <div className="bg-orbit-panel p-4">
          <p className="text-[9px] text-orbit-ink-faint">
            First breach (original)
          </p>
          <p className="mt-1 font-display text-2xl tabular-nums text-orbit-ink">
            {original.dtfb !== null ? Math.round(original.dtfb) : '—'}
          </p>
        </div>
        <div className="bg-orbit-amber-soft p-4">
          <p className="text-[9px] text-orbit-amber">
            First breach (amended)
          </p>
          <p className="mt-1 font-display text-2xl tabular-nums text-orbit-amber">
            {amended.dtfb !== null ? Math.round(amended.dtfb) : '—'}
          </p>
        </div>
        <div className="bg-orbit-panel p-4">
          <p className="text-[9px] text-orbit-ink-faint">
            Continuity change
          </p>
          <p
            className={`mt-1 text-2xl tabular-nums ${
              daysDelta < 0 ? 'text-orbit-red' : 'text-orbit-green'
            }`}
          >
            {daysDelta > 0 ? `+${daysDelta}` : daysDelta} days
          </p>
        </div>
        <div className="bg-orbit-panel p-4">
          <p className="text-[9px] text-orbit-ink-faint">
            Cost change
          </p>
          <p className="mt-1 text-xl tabular-nums text-orbit-ink">
            {formatUsdM(costDeltaUsd)}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="orbit-table min-w-[520px]">
          <thead>
            <tr>
              <th scope="col">Metric</th>
              <th scope="col" className="num">
                Original
              </th>
              <th scope="col" className="num">
                Amended
              </th>
              <th scope="col" className="num">
                Delta
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="text-[10px] text-orbit-ink-dim">
                  {r.label}
                </td>
                <td className="num text-orbit-ink-dim">{r.original}</td>
                <td className={`num font-semibold ${r.highlight ? 'text-orbit-amber' : 'text-orbit-ink'}`}>
                  {r.amended}
                </td>
                <td className="num text-orbit-ink-faint">{r.delta ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tradeOff.length > 0 && (
        <div
          role="note"
          className="border-t border-orbit-border border-l-2 border-l-orbit-amber bg-orbit-panel-raised p-4 sm:p-5"
        >
          <p className="text-[10px] font-semibold text-orbit-amber">
            Trade-off
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-orbit-ink">{tradeOff.join('. ')}.</p>
        </div>
      )}
    </section>
  );
}
