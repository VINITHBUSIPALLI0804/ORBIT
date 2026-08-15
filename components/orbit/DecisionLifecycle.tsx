export type LifecycleStatus = 'recommended' | 'amended' | 'approved' | 'rejected';

type NodeState = 'reached' | 'pending' | 'skipped';

interface LifecycleNode {
  key: LifecycleStatus;
  label: string;
  state: NodeState;
}

const nodeClass = (key: LifecycleStatus, state: NodeState): string => {
  if (state === 'skipped') return 'text-orbit-ink-faint';
  const reached =
    state === 'reached'
      ? key === 'approved'
        ? 'border-orbit-green text-orbit-green'
        : key === 'rejected'
          ? 'border-orbit-red text-orbit-red'
          : 'border-orbit-amber text-orbit-amber'
      : 'border-orbit-border-strong text-orbit-ink-faint';
  return reached;
};

/**
 * The decision lifecycle, made explicit: RECOMMENDED → AMENDED → APPROVED /
 * REJECTED. A recommendation is never presented as an approval. The reached
 * path is derived from the record's own status and amended flag.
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
    label: key,
    state: reached.includes(key) ? 'reached' : key === 'amended' ? 'skipped' : 'pending',
  }));

  return (
    <section aria-labelledby="decision-lifecycle-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="decision-lifecycle-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Decision lifecycle
      </h2>

      <ol className="mt-5 flex flex-col lg:flex-row lg:items-stretch lg:gap-4">
        {nodes.map((node, i) => (
          <li key={node.key} className="flex flex-1 gap-3 lg:flex-col lg:gap-2">
            <div className="flex flex-col items-center lg:hidden">
              <span
                className={`flex h-2.5 w-2.5 shrink-0 rounded-sm border ${nodeClass(node.key, node.state)}`}
                aria-hidden="true"
              />
              {i < nodes.length - 1 && (
                <span className="mt-1 w-px flex-1 bg-orbit-border" aria-hidden="true" />
              )}
            </div>
            <div className="hidden lg:block" aria-hidden="true">
              <span
                className={`block h-2.5 w-2.5 rounded-sm border ${nodeClass(node.key, node.state)}`}
              />
            </div>
            <div className="pb-6 lg:pb-0">
              <div
                className={`font-mono text-[11px] uppercase tracking-[0.14em] ${nodeClass(node.key, node.state)}`}
              >
                {node.label}
              </div>
              <div className="mt-1 text-xs text-orbit-ink-faint">
                {node.state === 'reached'
                  ? node.key === 'approved'
                    ? 'recorded'
                    : node.key === 'rejected'
                      ? 'recorded'
                      : 'reached'
                  : node.state === 'skipped'
                    ? 'not taken'
                    : 'not yet reached'}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-2 text-xs leading-relaxed text-orbit-ink-faint">
        The human decides. A recommendation is not a decision until it is
        approved or rejected and recorded here.
      </p>
    </section>
  );
}
