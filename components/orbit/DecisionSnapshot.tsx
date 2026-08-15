export interface SnapshotView {
  source: 'session' | 'seeded';
  id: string;
  scenarioLabel: string;
  decision: string;
  status: string;
  actionCount: number | null;
  firstBreach: number | null;
  assumptionCount: number;
  rationale: string;
  approver: string | null;
}

const statusClass = (status: string): string =>
  status === 'approved'
    ? 'text-orbit-green'
    : status === 'rejected'
      ? 'text-orbit-red'
      : 'text-orbit-amber';

/**
 * DECISION SNAPSHOT — a compact, frozen decision artifact. Every field comes
 * from a real record (this session's prototype record or a seeded history
 * entry); nothing here is invented at render time.
 */
export default function DecisionSnapshot({ view }: { view: SnapshotView }) {
  const rows: Array<{ label: string; value: string; mono?: boolean; tone?: string }> = [
    { label: 'Scenario', value: view.scenarioLabel },
    { label: 'Decision', value: view.decision },
    {
      label: 'Status',
      value: view.status,
      tone: statusClass(view.status),
    },
    { label: 'Actions', value: view.actionCount !== null ? `${view.actionCount}` : '—', mono: true },
    {
      label: 'First breach',
      value: view.firstBreach !== null ? `day ${Math.round(view.firstBreach)}` : 'No breach in horizon',
      mono: true,
    },
    { label: 'Assumptions', value: `${view.assumptionCount}`, mono: true },
    {
      label: 'Approver',
      value: view.approver ?? (view.source === 'session' ? 'Not captured — prototype' : '—'),
    },
    {
      label: 'Rationale',
      value: view.rationale.trim() || 'Not recorded yet',
    },
  ];

  return (
    <section aria-labelledby="decision-snapshot-heading" className="border-t border-orbit-border pt-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="decision-snapshot-heading"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          Decision snapshot
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          {view.id} · {view.source === 'session' ? 'this session' : 'seeded history'}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label} className="bg-orbit-panel px-4 py-3 sm:px-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              {row.label}
            </dt>
            <dd
              className={`mt-1 text-sm leading-snug ${
                row.tone ?? 'text-orbit-ink'
              } ${row.mono ? 'font-mono tabular-nums' : ''}`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 text-xs leading-relaxed text-orbit-ink-faint">
        Frozen artifact: what was decided, under these assumptions, at this time.
        {view.source === 'seeded' && ' Seeded entry — authored synthetic history, not live operations.'}
      </p>
    </section>
  );
}
