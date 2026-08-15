import type { Alert, Network, SolvedState } from '@/types/orbit';

const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2 };

const severityMeta: Record<string, { label: string; className: string; dot: string; border: string }> = {
  critical: {
    label: 'CRITICAL',
    className: 'border-orbit-red/50 bg-orbit-red/10 text-orbit-red',
    dot: 'bg-orbit-red',
    border: 'border-l-orbit-red',
  },
  high: {
    label: 'HIGH',
    className: 'border-orbit-amber/50 bg-orbit-amber/10 text-orbit-amber',
    dot: 'bg-orbit-amber',
    border: 'border-l-orbit-amber',
  },
  medium: {
    label: 'MEDIUM',
    className: 'border-orbit-border-strong/60 bg-orbit-border/40 text-orbit-ink-dim',
    dot: 'bg-orbit-ink-faint',
    border: 'border-l-orbit-border-strong',
  },
};

export default function CommandAlerts({ network, solved }: { network: Network; solved: SolvedState }) {
  const nameByRef = new Map<string, string>();
  for (const f of network.facilities) nameByRef.set(f.id, f.name);
  for (const s of network.suppliers) nameByRef.set(s.id, s.name);
  for (const r of network.routes) {
    const origin = network.ports.find((p) => p.id === r.originPortId)?.name.split(' ')[0] ?? r.originPortId;
    const dest = network.ports.find((p) => p.id === r.destPortId)?.name.split(' ')[0] ?? r.destPortId;
    nameByRef.set(r.id, `${origin} → ${dest}`);
  }
  for (const p of network.ports) nameByRef.set(p.id, p.name);

  const sorted = [...solved.alerts].sort((a, b) => {
    const sa = severityOrder[a.severity] ?? 9;
    const sb = severityOrder[b.severity] ?? 9;
    if (sa !== sb) return sa - sb;
    return a.timeToImpactDays - b.timeToImpactDays;
  });

  const impactLabel = (a: Alert): string =>
    a.timeToImpactDays === 0
      ? 'Active Now'
      : `Impact in ${a.timeToImpactDays}d`;

  const entityLabel = (a: Alert): string => {
    const name = nameByRef.get(a.entityRef);
    return name ? `${name}` : a.entityRef;
  };

  return (
    <section
      aria-labelledby="alerts-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-orbit-border pb-3">
        <h2
          id="alerts-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          ACTIVE OPERATIONAL ALERTS
        </h2>
        <span className="font-mono text-[10px] text-orbit-ink-faint">
          {sorted.length} Active Feeds
        </span>
      </div>

      <ul className="mt-4 space-y-2">
        {sorted.map((a) => {
          const meta = severityMeta[a.severity] ?? severityMeta.medium;
          return (
            <li
              key={a.id}
              className={['border border-orbit-border border-l-3 bg-orbit-bg/80 p-3.5 transition-colors hover:bg-orbit-bg', meta.border].join(' ')}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={[
                    'inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em]',
                    meta.className,
                  ].join(' ')}
                >
                  <span className={['h-1 w-1 rounded-full', meta.dot].join(' ')} aria-hidden="true" />
                  {meta.label}
                </span>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-dim">
                  {a.type}
                </span>
                <span className="font-mono text-[10px] text-orbit-ink-faint">[{entityLabel(a)}]</span>
                <span className="ml-auto font-mono text-[10px] tabular-nums text-orbit-amber">
                  {impactLabel(a)}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-orbit-ink">{a.message}</p>
              <p className="mt-1 font-mono text-[9px] text-orbit-ink-faint">{a.timestamp}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
