import type { Alert, Network, SolvedState } from '@/types/orbit';

const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2 };

const severityMeta: Record<string, { label: string; className: string; dot: string; border: string }> = {
  critical: {
    label: 'Critical',
    className: 'border-orbit-red/40 bg-orbit-red/10 text-orbit-red',
    dot: 'bg-orbit-red',
    border: 'border-l-orbit-red',
  },
  high: {
    label: 'High',
    className: 'border-orbit-amber/40 bg-orbit-amber/10 text-orbit-amber',
    dot: 'bg-orbit-amber',
    border: 'border-l-orbit-amber',
  },
  medium: {
    label: 'Medium',
    className: 'border-orbit-border-strong/60 bg-orbit-border/40 text-orbit-ink-dim',
    dot: 'bg-orbit-ink-faint',
    border: 'border-l-orbit-border-strong',
  },
};

/**
 * Compact operational alert list. Alerts are solve()'s own (network.ts alerts
 * with facility time-to-impact recomputed by the solver); severity labels and
 * ordering are the existing severity levels. Nothing is invented and no new
 * alert engine is built.
 */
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
      ? 'Active now'
      : `Impact in ${a.timeToImpactDays} day${a.timeToImpactDays === 1 ? '' : 's'}`;

  const entityLabel = (a: Alert): string => {
    const name = nameByRef.get(a.entityRef);
    return name ? `${name} (${a.entityRef})` : a.entityRef;
  };

  return (
    <section
      aria-labelledby="alerts-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <h2
        id="alerts-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Alerts
      </h2>

      <ul className="mt-4 space-y-2">
        {sorted.map((a) => {
          const meta = severityMeta[a.severity] ?? severityMeta.medium;
          return (
            <li
              key={a.id}
              className={['border border-orbit-border border-l-2 bg-orbit-bg p-3', meta.border].join(' ')}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={[
                    'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]',
                    meta.className,
                  ].join(' ')}
                >
                  <span className={['h-1 w-1 rounded-full', meta.dot].join(' ')} aria-hidden="true" />
                  {meta.label}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-orbit-ink-dim">
                  {a.type}
                </span>
                <span className="font-mono text-[11px] text-orbit-ink-faint">{entityLabel(a)}</span>
                <span className="ml-auto font-mono text-[11px] tabular-nums text-orbit-ink-faint">
                  {impactLabel(a)}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-orbit-ink">{a.message}</p>
              <p className="mt-1 font-mono text-[10px] text-orbit-ink-faint">{a.timestamp}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
