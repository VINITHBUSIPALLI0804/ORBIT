/**
 * FROZEN ASSUMPTIONS — the assumptions a decision was made under. These belong
 * to the decision record, not to the live scenario: the scenario may be
 * re-solved later, but this record keeps the assumptions it was frozen with.
 */
export default function FrozenAssumptions({ assumptions }: { assumptions: string[] }) {
  return (
    <section aria-labelledby="frozen-assumptions-heading">
      <h2
        id="frozen-assumptions-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Frozen assumptions
      </h2>

      <ul className="mt-3 border border-orbit-border bg-orbit-panel">
        {assumptions.map((assumption) => (
          <li
            key={assumption}
            className="flex gap-3 border-b border-orbit-border px-4 py-2.5 last:border-b-0 sm:px-5"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-orbit-amber" aria-hidden="true" />
            <span className="text-sm leading-relaxed text-orbit-ink-dim">{assumption}</span>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs leading-relaxed text-orbit-ink-faint">
        These assumptions belong to this decision record. They are frozen here;
        changing the underlying scenario does not rewrite what was decided under
        them.
      </p>
    </section>
  );
}
