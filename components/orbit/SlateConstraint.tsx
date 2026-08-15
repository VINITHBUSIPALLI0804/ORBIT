import type { Network, SlateCheck } from '@/types/orbit';

function EnvelopeBar({
  apiGravity,
  apiMin,
  apiMax,
}: {
  apiGravity: number;
  apiMin: number;
  apiMax: number;
}) {
  const lo = Math.min(apiMin, apiGravity) - 4;
  const hi = Math.max(apiMax, apiGravity) + 4;
  const span = hi - lo || 1;
  const xOf = (v: number) => ((v - lo) / span) * 200;
  const outside = apiGravity < apiMin || apiGravity > apiMax;
  const gx = xOf(apiGravity);
  const x0 = xOf(apiMin);
  const x1 = xOf(apiMax);

  return (
    <svg viewBox="0 0 200 28" className="mt-3 h-7 w-full" aria-hidden="true">
      <rect x="0" y="10" width="200" height="8" fill="var(--orbit-panel-subtle)" />
      <rect
        x={x0}
        y="10"
        width={Math.max(0, x1 - x0)}
        height="8"
        fill="var(--orbit-green)"
        opacity="0.35"
      />
      <line
        x1={gx}
        x2={gx}
        y1="4"
        y2="24"
        stroke={outside ? 'var(--orbit-red)' : 'var(--orbit-amber)'}
        strokeWidth="2"
      />
      <text
        x={gx}
        y="8"
        textAnchor="middle"
        fill={outside ? 'var(--orbit-red)' : 'var(--orbit-ink-dim)'}
        fontSize="8"
        fontFamily="var(--font-orbit-mono)"
      >
        {apiGravity.toFixed(1)}°
      </text>
    </svg>
  );
}

export default function SlateConstraint({
  network,
  blockedPairs,
  blockedKbd,
  admissibleKbd,
}: {
  network: Network;
  blockedPairs: SlateCheck[];
  blockedKbd: number;
  admissibleKbd: number;
}) {
  const rows = blockedPairs.map((c) => {
    const supplier = network.suppliers.find((s) => s.id === c.supplierId);
    const facility = network.facilities.find((f) => f.id === c.facilityId);
    return {
      grade: supplier?.grade ?? c.supplierId,
      apiGravity: supplier?.apiGravity,
      sulphurPct: supplier?.sulphurPct,
      facilityName: facility?.name ?? c.facilityId,
      envelope: facility?.slateEnvelope,
      reason: c.reason,
    };
  });

  return (
    <section aria-labelledby="slate-constraint-heading" className="border border-orbit-border bg-orbit-panel">
      <div className="border-b border-orbit-border px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="slate-constraint-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
          >
            Slate compatibility
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Not every barrel can replace every barrel
          </span>
        </div>
        <p className="mt-1 max-w-3xl text-sm text-orbit-ink-dim">
          Replacement crude is not fully fungible. A refinery is designed for a strict envelope of
          API gravity and sulphur; any grade exceeding those bounds is rejected regardless of
          availability.
        </p>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
        {rows.map((r) => (
          <article
            key={`${r.grade}-${r.facilityName}`}
            className="border border-orbit-red/40 border-l-2 border-l-orbit-red bg-orbit-panel-raised p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-orbit-ink sm:text-sm">
                  {r.grade} <span className="text-orbit-ink-faint">→</span>{' '}
                  <span className="font-semibold text-orbit-red">{r.facilityName}</span>
                </p>
              </div>
              <span className="orbit-badge orbit-badge-red">Blocked</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">{r.reason}</p>
            {r.apiGravity !== undefined && r.envelope && (
              <>
                <EnvelopeBar
                  apiGravity={r.apiGravity}
                  apiMin={r.envelope.apiMin}
                  apiMax={r.envelope.apiMax}
                />
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.06em] text-orbit-ink-faint">
                  {r.apiGravity.toFixed(1)}° API · {r.sulphurPct?.toFixed(2)}% S against envelope{' '}
                  {r.envelope.apiMin}–{r.envelope.apiMax}° / ≤{r.envelope.sulphurMax.toFixed(2)}% S
                </p>
              </>
            )}
          </article>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden border-t border-orbit-border bg-orbit-border">
        <div className="bg-orbit-panel p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Blocked on slate
          </p>
          <p className="mt-2 font-display text-3xl tabular-nums text-orbit-red">
            {blockedKbd.toLocaleString()}
            <span className="ml-1 font-mono text-xs">kbd</span>
          </p>
        </div>
        <div className="bg-orbit-panel p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Admissible replacement
          </p>
          <p className="mt-2 font-display text-3xl tabular-nums text-orbit-green">
            {admissibleKbd.toLocaleString()}
            <span className="ml-1 font-mono text-xs">kbd</span>
          </p>
        </div>
      </div>
    </section>
  );
}
