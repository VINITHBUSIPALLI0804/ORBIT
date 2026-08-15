export type LifecycleStatus = 'recommended' | 'amended' | 'approved' | 'rejected';

type NodeState = 'reached' | 'pending' | 'skipped';

interface LifecycleNode {
  key: LifecycleStatus;
  label: string;
  state: NodeState;
}

const nodeMeta = (key: LifecycleStatus, state: NodeState) => {
  if (state === 'skipped') {
    return {
      border: 'border-orbit-border',
      text: 'text-orbit-ink-faint/60',
      badge: 'SKIPPED',
      fill: 'bg-orbit-panel',
    };
  }
  if (state === 'reached') {
    if (key === 'approved')
      return {
        border: 'border-orbit-green',
        text: 'text-orbit-green font-semibold',
        badge: 'RECORDED',
        fill: 'bg-orbit-green-soft',
      };
    if (key === 'rejected')
      return {
        border: 'border-orbit-red',
        text: 'text-orbit-red font-semibold',
        badge: 'RECORDED',
        fill: 'bg-orbit-red-soft',
      };
    return {
      border: 'border-orbit-amber',
      text: 'text-orbit-amber font-semibold',
      badge: 'ACTIVE',
      fill: 'bg-orbit-amber-soft',
    };
  }
  return {
    border: 'border-orbit-border',
    text: 'text-orbit-ink-faint',
    badge: 'PENDING',
    fill: 'bg-orbit-panel',
  };
};

/**
 * Audit lifecycle: RECOMMENDED → AMENDED → APPROVED / REJECTED
 */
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
    <section
      aria-labelledby="decision-lifecycle-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="decision-lifecycle-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
        >
          Decision lifecycle
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Audit artifact
        </span>
      </div>

      {/* Timeline spine */}
      <div className="relative mt-6">
        <div
          className="absolute left-0 right-0 top-5 hidden h-px bg-orbit-border-strong sm:block"
          aria-hidden="true"
        />
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-2">
          {nodes.map((node, i) => {
            const meta = nodeMeta(node.key, node.state);
            return (
              <li key={node.key} className="relative">
                <div
                  className={`border p-4 ${meta.border} ${meta.fill} transition-colors`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-mono ${
                        node.state === 'reached'
                          ? 'border-current bg-orbit-panel text-inherit'
                          : 'border-orbit-border text-orbit-ink-faint'
                      } ${meta.text}`}
                    >
                      {i + 1}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
                      {meta.badge}
                    </span>
                  </div>
                  <p
                    className={`mt-3 font-mono text-[11px] uppercase tracking-[0.14em] ${meta.text}`}
                  >
                    {node.label}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
        Recommended → Amended → Approved / Rejected
      </p>
    </section>
  );
}
