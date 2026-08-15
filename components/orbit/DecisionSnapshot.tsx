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
  const rows: Array<{ label: string; value: string; tone?: string }> = [
    { label: 'Disruption scenario', value: view.scenarioLabel },
    { label: 'Authorized strategy', value: view.decision },
    {
      label: 'Decision outcome',
      value: view.status.charAt(0).toUpperCase() + view.status.slice(1),
      tone: statusClass(view.status),
    },
    { label: 'Authorized actions', value: view.actionCount !== null ? `${view.actionCount} steps` : '—' },
    {
      label: 'Projected breach',
      value: view.firstBreach !== null ? `Day ${Math.round(view.firstBreach)}` : 'No breach in horizon',
    },
    { label: 'Frozen assumptions', value: `${view.assumptionCount} constraints` },
    {
      label: 'Approver',
      value: view.approver ?? (view.source === 'session' ? 'Session operator' : '—'),
    },
    {
      label: 'Recorded rationale',
      value: view.rationale.trim() || 'No recorded rationale',
    },
  ];

  return (
    <section aria-labelledby="decision-snapshot-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orbit-border pb-3">
        <h2
          id="decision-snapshot-heading"
          className="text-sm font-semibold text-orbit-ink-faint"
        >
          Decision snapshot
        </h2>
        <span className="text-[10px] text-orbit-ink-faint">
          {view.source === 'session' ? 'Current session' : 'Historical record'}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label} className="bg-orbit-panel p-4 flex flex-col justify-between">
            <dt className="text-[9px] text-orbit-ink-faint">
              {row.label}
            </dt>
            <dd
              className={`mt-1.5 text-xs sm:text-sm font-medium ${
                row.tone ?? 'text-orbit-ink'
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
