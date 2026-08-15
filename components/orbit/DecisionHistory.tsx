export interface HistoryRow {
  id: string;
  timestamp: string;
  scenarioLabel: string;
  strategyName: string;
  decision: 'approved' | 'amended' | 'rejected';
  projectedDtfb: number;
  realisedDtfb: number | null;
  rationale: string;
  isPrototype: boolean;
  actionCount?: number | null;
  assumptionCount?: number;
  approver?: string | null;
}

const statusClass = (decision: HistoryRow['decision']): string =>
  decision === 'approved'
    ? 'text-orbit-green font-semibold'
    : decision === 'rejected'
      ? 'text-orbit-red font-semibold'
      : 'text-orbit-amber font-semibold';

const statusBadge = (decision: HistoryRow['decision']) =>
  decision === 'approved'
    ? 'border-orbit-green/40 bg-orbit-green/10 text-orbit-green'
    : decision === 'rejected'
      ? 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red'
      : 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber';

const toDate = (iso: string): string => {
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return iso;
  }
};

function ResultCell({ row }: { row: HistoryRow }) {
  return (
    <div className="font-mono text-xs tabular-nums text-orbit-ink">
      Day {Math.round(row.projectedDtfb)}
      {row.realisedDtfb !== null && (
        <span className="text-orbit-ink-faint"> → Day {Math.round(row.realisedDtfb)}</span>
      )}
    </div>
  );
}

export default function DecisionHistory({ rows }: { rows: HistoryRow[] }) {
  return (
    <section aria-labelledby="decision-history-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border pb-3">
        <h2
          id="decision-history-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          HISTORICAL CONTINUITY DECISION REGISTER
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          {rows.length} Recorded Entries
        </span>
      </div>

      {/* Desktop register table */}
      <div className="mt-4 hidden overflow-hidden border border-orbit-border md:block bg-orbit-panel">
        <table className="w-full table-fixed border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-orbit-border bg-orbit-panel-raised font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              <th scope="col" className="w-[16%] px-4 py-3 font-normal">Date · Record ID</th>
              <th scope="col" className="w-[18%] px-4 py-3 font-normal">Scenario</th>
              <th scope="col" className="w-[20%] px-4 py-3 font-normal">Authorized Strategy</th>
              <th scope="col" className="w-[12%] px-4 py-3 font-normal">Status</th>
              <th scope="col" className="w-[14%] px-4 py-3 font-normal">Projected → Realised</th>
              <th scope="col" className="w-[20%] px-4 py-3 font-normal">Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border/60">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-orbit-panel-raised/50 align-top">
                <td className="px-4 py-3">
                  <div className="font-mono text-[10px] uppercase text-orbit-ink-faint">{toDate(row.timestamp)}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-orbit-ink-dim">{row.id}</div>
                  {row.isPrototype && (
                    <span className="mt-1 inline-block border border-orbit-amber/50 bg-orbit-amber/10 px-1.5 py-0.2 font-mono text-[8px] uppercase tracking-[0.1em] text-orbit-amber rounded-xs">
                      THIS SESSION
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-orbit-ink-dim">{row.scenarioLabel}</td>
                <td className="px-4 py-3 font-medium text-orbit-ink">{row.strategyName}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] rounded-xs ${statusBadge(row.decision)}`}>
                    {row.decision}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <ResultCell row={row} />
                </td>
                <td className="px-4 py-3">
                  <p className="truncate text-xs leading-relaxed text-orbit-ink-dim" title={row.rationale}>
                    {row.rationale}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked records */}
      <ul className="mt-4 space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={row.id} className="border border-orbit-border bg-orbit-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                {toDate(row.timestamp)} · {row.id}
              </span>
              {row.isPrototype && (
                <span className="border border-orbit-amber/40 bg-orbit-amber/10 px-1.5 py-0.2 font-mono text-[8px] uppercase tracking-[0.1em] text-orbit-amber">
                  THIS SESSION
                </span>
              )}
            </div>
            <p className="mt-2 text-sm font-semibold text-orbit-ink">{row.strategyName}</p>
            <p className="mt-0.5 text-xs text-orbit-ink-dim">{row.scenarioLabel}</p>
            <div className="mt-2 flex items-center justify-between border-t border-orbit-border/60 pt-2">
              <span className={`font-mono text-[10px] uppercase font-semibold ${statusClass(row.decision)}`}>
                {row.decision}
              </span>
              <ResultCell row={row} />
            </div>
            <p className="mt-2 text-xs text-orbit-ink-dim italic">&ldquo;{row.rationale}&rdquo;</p>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[10px] font-mono leading-relaxed text-orbit-ink-faint">
        Historical realised values represent illustrative synthetic evaluation data from baseline scenarios.
      </p>
    </section>
  );
}
