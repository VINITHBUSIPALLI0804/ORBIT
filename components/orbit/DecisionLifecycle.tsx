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
      badge: 'Skipped',
      fill: 'bg-orbit-panel',
    };
  }
  if (state === 'reached') {
    if (key === 'approved')
      return {
        border: 'border-orbit-green',
        text: 'text-orbit-green font-semibold',
        badge: 'Recorded',
        fill: 'bg-orbit-green-soft',
      };
    if (key === 'rejected')
      return {
        border: 'border-orbit-red',
        text: 'text-orbit-red font-semibold',
        badge: 'Recorded',
        fill: 'bg-orbit-red-soft',
      };
    return {
      border: 'border-orbit-amber',
      text: 'text-orbit-amber font-semibold',
      badge: 'Active',
      fill: 'bg-orbit-amber-soft',
    };
  }
  return {
    border: 'border-orbit-border',
    text: 'text-orbit-ink-faint',
    badge: 'Pending',
    fill: 'bg-orbit-panel',
  };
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
    label: key.charAt(0).toUpperCase() + key.slice(1),
    state: reached.includes(key) ? 'reached' : key === 'amended' ? 'skipped' : 'pending',
  }));

  return (
    <section
      aria-labelledby="decision-lifecycle-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <h2
        id="decision-lifecycle-heading"
        className="text-sm font-semibold text-orbit-amber"
      >
        Decision lifecycle
      </h2>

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
                      className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${
                        node.state === 'reached'
                          ? 'border-current bg-orbit-panel text-inherit'
                          : 'border-orbit-border text-orbit-ink-faint'
                      } ${meta.text}`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[9px] text-orbit-ink-faint">
                      {meta.badge}
                    </span>
                  </div>
                  <p
                    className={`mt-3 text-[11px] ${meta.text}`}
                  >
                    {node.label}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-4 text-[10px] text-orbit-ink-faint">
        Recommended, Amended, Approved or Rejected
      </p>
    </section>
  );
}
