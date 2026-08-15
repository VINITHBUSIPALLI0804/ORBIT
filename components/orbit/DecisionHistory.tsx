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
  /** Seeded entries only — supporting fields for the snapshot artifact. */
  actionCount?: number | null;
  assumptionCount?: number;
  approver?: string | null;
}

const statusClass = (decision: HistoryRow['decision']): string =>
  decision === 'approved'
    ? 'text-orbit-green'
    : decision === 'rejected'
      ? 'text-orbit-red'
      : 'text-orbit-amber';

const statusLabel = (decision: HistoryRow['decision']): string =>
  decision === 'approved' ? 'Approved' : decision === 'rejected' ? 'Rejected' : 'Amended';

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
      day {Math.round(row.projectedDtfb)}
      {row.realisedDtfb !== null && (
        <span className="text-orbit-ink-faint"> → day {Math.round(row.realisedDtfb)}</span>
      )}
    </div>
  );
}

/**
 * DECISION HISTORY — the seeded ledger from data/network.ts as a compact
 * operational register, newest first. A this-session prototype decision (if
 * any) leads the list. Realised values are authored synthetic outcomes, shown
 * clearly as illustrative.
 */
export default function DecisionHistory({ rows }: { rows: HistoryRow[] }) {
  return (
    <section aria-labelledby="decision-history-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="decision-history-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Decision history
      </h2>

      {/* Desktop register */}
      <div className="mt-4 hidden overflow-hidden border border-orbit-border md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Recorded decisions, newest first</caption>
          <thead>
            <tr className="border-b border-orbit-border bg-orbit-panel">
              {['Date · ID', 'Scenario', 'Decision', 'Status', 'Projected → realised', 'Rationale'].map(
                (heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-orbit-ink-faint"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-orbit-border bg-orbit-bg">
            {rows.map((row) => (
              <tr key={row.id} className="align-top">
                <td className="px-4 py-3">
                  <div className="font-mono text-[10px] uppercase text-orbit-ink-faint">{toDate(row.timestamp)}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-orbit-ink-dim">{row.id}</div>
                  {row.isPrototype && (
                    <span className="mt-1 inline-block border border-orbit-border-strong px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                      This session
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-orbit-ink-dim">{row.scenarioLabel}</td>
                <td className="px-4 py-3 text-sm text-orbit-ink">{row.strategyName}</td>
                <td className={`px-4 py-3 font-mono text-xs uppercase tracking-[0.12em] ${statusClass(row.decision)}`}>
                  {statusLabel(row.decision)}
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
          <li key={row.id} className="border border-orbit-border bg-orbit-panel px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                {toDate(row.timestamp)} · {row.id}
              </span>
              {row.isPrototype && (
                <span className="border border-orbit-border-strong px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                  This session
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-orbit-ink">{row.strategyName}</p>
            <p className="mt-0.5 text-xs text-orbit-ink-dim">{row.scenarioLabel}</p>
            <p className={`mt-2 font-mono text-xs uppercase tracking-[0.12em] ${statusClass(row.decision)}`}>
              {statusLabel(row.decision)}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-orbit-ink">
              day {Math.round(row.projectedDtfb)}
              {row.realisedDtfb !== null && (
                <span className="text-orbit-ink-faint"> → day {Math.round(row.realisedDtfb)}</span>
              )}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">{row.rationale}</p>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs leading-relaxed text-orbit-ink-faint">
        Realised values are illustrative — authored synthetic outcomes from the
        seeded dataset, not live operations. Nothing here is measuring a real
        network.
      </p>
    </section>
  );
}
