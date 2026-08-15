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
    ? 'text-orbit-green font-semibold'
    : status === 'rejected'
      ? 'text-orbit-red font-semibold'
      : 'text-orbit-amber font-semibold';

export default function DecisionSnapshot({ view }: { view: SnapshotView }) {
  const rows: Array<{ label: string; value: string; mono?: boolean; tone?: string }> = [
    { label: 'Disruption Scenario', value: view.scenarioLabel },
    { label: 'Authorized Strategy', value: view.decision },
    {
      label: 'Decision Outcome',
      value: view.status.toUpperCase(),
      tone: statusClass(view.status),
    },
    { label: 'Authorized Actions', value: view.actionCount !== null ? `${view.actionCount} steps` : '—', mono: true },
    {
      label: 'Projected Breach',
      value: view.firstBreach !== null ? `Day ${Math.round(view.firstBreach)}` : 'No breach in horizon',
      mono: true,
    },
    { label: 'Frozen Assumptions', value: `${view.assumptionCount} constraints`, mono: true },
    {
      label: 'Authorizing Officer',
      value: view.approver ?? (view.source === 'session' ? 'Session Operator (Prototype)' : '—'),
    },
    {
      label: 'Recorded Rationale',
      value: view.rationale.trim() || 'No recorded rationale',
    },
  ];

  return (
    <section aria-labelledby="decision-snapshot-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orbit-border pb-3">
        <h2
          id="decision-snapshot-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          DECISION SNAPSHOT ARTIFACT
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          {view.id} · {view.source === 'session' ? 'Current Session' : 'Seeded Historical Register'}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label} className="bg-orbit-panel p-4 flex flex-col justify-between">
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              {row.label}
            </dt>
            <dd
              className={`mt-1.5 text-xs sm:text-sm font-medium ${
                row.tone ?? 'text-orbit-ink'
              } ${row.mono ? 'font-mono tabular-nums' : ''}`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
