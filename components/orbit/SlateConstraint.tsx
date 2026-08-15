export interface BlockedLaneView {
  headroomKbd: number;
  supplierGrade: string;
  apiGravity: number;
  facilityName: string;
  apiMax: number;
}

/**
 * Not every barrel can replace every barrel. `blocked` is the largest
 * headroom lane the engine actually excluded on slate grounds for the
 * current scenario — never an invented pairing.
 */
export default function SlateConstraint({ blocked }: { blocked: BlockedLaneView | null }) {
  return (
    <div className="border border-orbit-border bg-orbit-panel p-4 sm:p-5">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
        Grade compatibility
      </h3>

      {blocked ? (
        <>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-light tabular-nums text-orbit-red">
              {blocked.headroomKbd.toFixed(1)}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.1em] text-orbit-red">kbd blocked</span>
          </div>
          <dl className="mt-3 space-y-1.5 font-mono text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-orbit-ink-faint">Grade</dt>
              <dd className="text-right text-orbit-ink">
                {blocked.supplierGrade} · {blocked.apiGravity.toFixed(1)}° API
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-orbit-ink-faint">{blocked.facilityName} envelope</dt>
              <dd className="text-right text-orbit-ink">≤ {blocked.apiMax.toFixed(1)}° API</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-orbit-ink-dim">Not every barrel can replace every barrel.</p>
        </>
      ) : (
        <p className="mt-3 text-sm text-orbit-ink-dim">
          Every reachable replacement lane falls within its destination refinery&apos;s processing
          envelope at this scenario.
        </p>
      )}
    </div>
  );
}
