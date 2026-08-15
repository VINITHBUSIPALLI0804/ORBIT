import type { Network, SlateCheck } from '@/types/orbit';

/**
 * Refinery slate constraint — ORBIT's most important differentiator on this
 * screen. Replacement crude is not fully fungible: the solver's own
 * slateChecks show exactly which grades a plant's envelope refuses and why.
 * The reasons are verbatim solver output, never authored here.
 */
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
      className="border-t border-orbit-border pt-8"
    >
      <h2
        id="slate-constraint-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Refinery slate constraint
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
        Replacement crude is not fully fungible. A plant is configured for an
        envelope of API gravity and sulphur; a grade outside it is refused
        regardless of price or availability. These refusals are the solver&apos;s
        own slate checks.
      </p>

      <div className="mt-4 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <article key={`${r.grade}-${r.facilityName}`} className="bg-orbit-panel px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-orbit-ink">
                {r.grade} <span className="text-orbit-ink-faint">→</span>{' '}
                <span className="text-orbit-red">{r.facilityName}</span>
              </p>
              <span className="border border-orbit-red/40 bg-orbit-red/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-red">
                Blocked
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">{r.reason}</p>
            {r.apiGravity !== undefined && r.envelope && (
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-faint">
                {r.apiGravity.toFixed(1)}° API · {r.sulphurPct?.toFixed(2)}% S against{' '}
                {r.envelope.apiMin}–{r.envelope.apiMax}° / {r.envelope.sulphurMax.toFixed(2)}% S
              </p>
            )}
          </article>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-px overflow-hidden border border-orbit-border bg-orbit-border">
        <div className="flex-1 bg-orbit-panel px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Replacement volume refused on slate
          </p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-orbit-red">
            {blockedKbd.toLocaleString()} kbd
          </p>
        </div>
        <div className="flex-1 bg-orbit-panel px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Replacement volume admissible
          </p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-orbit-green">
            {admissibleKbd.toLocaleString()} kbd
          </p>
        </div>
      </div>
    </section>
  );
}
