import type { Network, SlateCheck } from '@/types/orbit';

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
    <section
      aria-labelledby="slate-constraint-heading"
      className="border-t border-orbit-border pt-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="slate-constraint-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          REFINERY SLATE COMPATIBILITY LIMITS
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Metallurgical Envelopes (API & Sulphur)
        </span>
      </div>
      <p className="mt-1 max-w-3xl text-xs sm:text-sm text-orbit-ink-dim">
        Replacement crude is not fully fungible. A refinery is designed for a strict envelope of API gravity and sulphur;
        any grade exceeding those bounds is rejected regardless of availability.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <article key={`${r.grade}-${r.facilityName}`} className="border border-orbit-red/40 bg-orbit-panel p-4 border-l-2 border-l-orbit-red">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-orbit-ink">
                  {r.grade} <span className="text-orbit-ink-faint">→</span>{' '}
                  <span className="text-orbit-red font-semibold">{r.facilityName}</span>
                </p>
              </div>
              <span className="border border-orbit-red/40 bg-orbit-red/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-orbit-red">
                BLOCKED
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">{r.reason}</p>
            {r.apiGravity !== undefined && r.envelope && (
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.06em] text-orbit-ink-faint border-t border-orbit-border pt-2">
                {r.apiGravity.toFixed(1)}° API · {r.sulphurPct?.toFixed(2)}% S against{' '}
                {r.envelope.apiMin}–{r.envelope.apiMax}° / {r.envelope.sulphurMax.toFixed(2)}% S max
              </p>
            )}
          </article>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden border border-orbit-border bg-orbit-border">
        <div className="bg-orbit-panel p-4 flex flex-col justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Replacement Volume Blocked on Slate
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium tabular-nums text-orbit-red">
            {blockedKbd.toLocaleString()} kbd
          </p>
        </div>
        <div className="bg-orbit-panel p-4 flex flex-col justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Replacement Volume Admissible
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-medium tabular-nums text-orbit-green">
            {admissibleKbd.toLocaleString()} kbd
          </p>
        </div>
      </div>
    </section>
  );
}
