export type LifecycleStatus = 'recommended' | 'amended' | 'approved' | 'rejected';

type NodeState = 'reached' | 'pending' | 'skipped';

interface LifecycleNode {
  key: LifecycleStatus;
  label: string;
  state: NodeState;
}

const nodeMeta = (key: LifecycleStatus, state: NodeState) => {
  if (state === 'skipped') {
    return { border: 'border-orbit-border', text: 'text-orbit-ink-faint/60', badge: 'SKIPPED' };
  }
  if (state === 'reached') {
    if (key === 'approved') return { border: 'border-orbit-green bg-orbit-green/10', text: 'text-orbit-green font-semibold', badge: 'RECORDED' };
    if (key === 'rejected') return { border: 'border-orbit-red bg-orbit-red/10', text: 'text-orbit-red font-semibold', badge: 'RECORDED' };
    return { border: 'border-orbit-amber bg-orbit-amber/10', text: 'text-orbit-amber font-semibold', badge: 'ACTIVE' };
  }
  return { border: 'border-orbit-border', text: 'text-orbit-ink-faint', badge: 'PENDING' };
};

export default function DecisionLifecycle({
  status,
  amended,
}: {
  status: LifecycleStatus;
  amended: boolean;
}) {
  const reached: LifecycleStatus[] = ['recommended'];
  if (status === 'amended') reached.push('amended');
  if (status === 'approved' || status === 'rejected') {
    if (amended) reached.push('amended');
    reached.push(status);
  }

  const nodes: LifecycleNode[] = (
    ['recommended', 'amended', 'approved', 'rejected'] as LifecycleStatus[]
  ).map((key) => ({
    key,
    label: key.toUpperCase(),
    state: reached.includes(key) ? 'reached' : key === 'amended' ? 'skipped' : 'pending',
  }));

  return (
    <section aria-labelledby="decision-lifecycle-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="decision-lifecycle-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          GOVERNANCE DECISION LIFECYCLE
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Audit Stage State
        </span>
      </div>

      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {nodes.map((node, i) => {
          const meta = nodeMeta(node.key, node.state);
          return (
            <li
              key={node.key}
              className={`border p-4 flex flex-col justify-between ${meta.border} bg-orbit-panel rounded-xs`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-orbit-ink-faint">0{i + 1}</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                  {meta.badge}
                </span>
              </div>
              <p className={`mt-2 font-mono text-xs uppercase tracking-[0.14em] ${meta.text}`}>
                {node.label}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
